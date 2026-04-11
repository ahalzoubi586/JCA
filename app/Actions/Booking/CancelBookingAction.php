<?php

namespace App\Actions\Booking;

use App\Models\Booking;
use App\Models\TripNotification;
use App\Models\User;
use Illuminate\Support\Facades\DB;

final class CancelBookingAction
{
    public function execute(Booking $booking, User $cancelledBy, ?string $reason = null): void
    {
        $isDriver = $booking->trip->driver_id === $cancelledBy->id;
        $wasConfirmed = $booking->status === 'confirmed';

        DB::transaction(function () use ($booking, $cancelledBy, $reason, $isDriver, $wasConfirmed) {
            $booking->update([
                'status'              => 'cancelled',
                'cancelled_at'        => now(),
                'cancellation_reason' => $reason ?? ($isDriver ? 'قرار السائق' : 'قرار الراكب'),
            ]);

            // TRUST SCENARIO: Financial Reconciliation
            if ($wasConfirmed || $booking->status === 'pending') {
                $passenger = $booking->passenger;
                $driver    = $booking->trip->driver;
                $total     = $booking->total_price;
                
                if ($isDriver) {
                    // Driver cancelled: Full refund to passenger
                    $passenger->wallet->credit($total, "استرداد كامل: السائق ألغى الحجز #{$booking->id}", $booking);
                } else {
                    // Passenger cancelled: Check timing for penalties
                    $hoursUntilTrip = now()->diffInHours($booking->trip->departure_time, false);
                    
                    if ($hoursUntilTrip >= 24) {
                        // More than 24h: Full refund
                        $passenger->wallet->credit($total, "استرداد كامل: إلغاء قبل 24 ساعة من الرحلة #{$booking->id}", $booking);
                    } elseif ($hoursUntilTrip >= 2) {
                        // Between 2h and 24h: 80% refund, 20% to driver
                        $penalty = $total * 0.20;
                        $refund  = $total * 0.80;
                        $passenger->wallet->credit($refund, "استرداد جزئي (80%): إلغاء ضمن 24 ساعة #{$booking->id}", $booking);
                        $driver->wallet->credit($penalty, "تعويض إلغاء راكب (20%): حجز #{$booking->id}", $booking);
                    } else {
                        // Less than 2h or after trip: No refund, full to driver
                        $driver->wallet->credit($total, "تعويض حجز راكب (إلغاء متأخر): حجز #{$booking->id}", $booking);
                    }
                }
            }

            // Recalculate seat count securely
            $booking->trip->recalculateBookedSeats();
            $booking->trip->refresh();

            if ($booking->trip->status === 'full' && !$booking->trip->is_full) {
                $booking->trip->update(['status' => 'active']);
            }

            // Notify the other party
            TripNotification::create([
                'user_id' => $isDriver ? $booking->passenger_id : $booking->trip->driver_id,
                'type'    => 'booking_cancelled',
                'data'    => [
                    'booking_id' => $booking->id,
                    'trip_id'    => $booking->trip_id,
                    'by'         => $isDriver ? 'driver' : 'passenger',
                    'reason'     => $reason,
                ],
            ]);
        });
    }
}
