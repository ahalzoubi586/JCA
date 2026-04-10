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
                    $booking->update([
                        'status'              => 'cancelled',
                        'cancelled_at'        => now(),
                        'cancellation_reason' => 'السائق ألغى الرحلة',
                    ]);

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
                $booking->update([
                    'status'              => 'cancelled',
                    'cancelled_at'        => now(),
                    'cancellation_reason' => 'الرحلة تم حذفها',
                ]);

                TripNotification::create([
                    'user_id' => $booking->passenger_id,
                    'type'    => 'booking_cancelled',
                    'data'    => ['booking_id' => $booking->id, 'trip_id' => $trip->id],
                ]);
            });
    }
}
