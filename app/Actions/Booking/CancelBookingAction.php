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

            // Refund commission if it was confirmed
            if ($wasConfirmed) {
                $commissionRate = config('wasalni.commission_rate', 0.10);
                $commission = $booking->total_price * $commissionRate;
                if ($commission > 0) {
                    $booking->trip->driver->wallet()->firstOrCreate(['balance' => 0])->credit(
                        $commission,
                        "استرداد عمولة لإلغاء الحجز #{$booking->id}",
                        $booking
                    );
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
