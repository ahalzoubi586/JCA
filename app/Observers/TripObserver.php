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

                    // TRUST SCENARIO: Driver cancels trip -> Full refund to passenger
                    $booking->passenger->wallet->credit(
                        $booking->total_price,
                        "استرداد كامل: السائق ألغى الرحلة #{$trip->id}",
                        $booking
                    );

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

                // TRUST SCENARIO: Trip deleted -> Full refund to passenger
                $booking->passenger->wallet->credit(
                    $booking->total_price,
                    "استرداد كامل: الرحلة تم حذفها #{$trip->id}",
                    $booking
                );

                TripNotification::create([
                    'user_id' => $booking->passenger_id,
                    'type'    => 'booking_cancelled',
                    'data'    => ['booking_id' => $booking->id, 'trip_id' => $trip->id],
                ]);
            });
    }
}
