<?php

namespace App\Observers;

use App\Models\Trip;
use App\Models\TripNotification;

class TripObserver
{
    /**
     * Auto-mark trip as completed if departure time has passed
     * and auto-cancel bookings on trip cancellation
     */
    public function updated(Trip $trip): void
    {
        // When a trip is cancelled, cancel all pending/confirmed bookings
        if ($trip->isDirty('status') && $trip->status === 'cancelled') {
            $trip->bookings()
                ->whereIn('status', ['pending', 'confirmed'])
                ->each(function ($booking) use ($trip) {
                    $wasConfirmed = $booking->status === 'confirmed';

                    $booking->update([
                        'status'              => 'cancelled',
                        'cancelled_at'        => now(),
                        'cancellation_reason' => 'السائق ألغى الرحلة',
                    ]);

                    // Refund commission
                    if ($wasConfirmed) {
                        $commissionRate = config('wasalni.commission_rate', 0.10);
                        $commission = $booking->total_price * $commissionRate;
                        if ($commission > 0) {
                            $trip->driver->wallet()->firstOrCreate(['balance' => 0])->credit(
                                $commission,
                                "استرداد عمولة لإلغاء الرحلة كاملةً للحجز #{$booking->id}",
                                $booking
                            );
                        }
                    }

                    // Notify each affected passenger
                    TripNotification::create([
                        'user_id' => $booking->passenger_id,
                        'type'    => 'booking_cancelled',
                        'data'    => [
                            'booking_id' => $booking->id,
                            'trip_id'    => $trip->id,
                            'reason'     => 'السائق ألغى الرحلة',
                        ],
                    ]);
                });
        }
    }

    /**
     * When a trip is soft-deleted, cancel all active bookings
     */
    public function deleted(Trip $trip): void
    {
        $trip->bookings()
            ->whereIn('status', ['pending', 'confirmed'])
            ->each(function ($booking) use ($trip) {
                $wasConfirmed = $booking->status === 'confirmed';

                $booking->update([
                    'status'              => 'cancelled',
                    'cancelled_at'        => now(),
                    'cancellation_reason' => 'الرحلة تم حذفها',
                ]);

                // Refund commission
                if ($wasConfirmed) {
                    $commissionRate = config('wasalni.commission_rate', 0.10);
                    $commission = $booking->total_price * $commissionRate;
                    if ($commission > 0) {
                        $trip->driver->wallet()->firstOrCreate(['balance' => 0])->credit(
                            $commission,
                            "استرداد عمولة لحذف الرحلة لحجز #{$booking->id}",
                            $booking
                        );
                    }
                }

                TripNotification::create([
                    'user_id' => $booking->passenger_id,
                    'type'    => 'booking_cancelled',
                    'data'    => ['booking_id' => $booking->id, 'trip_id' => $trip->id],
                ]);
            });
    }
}
