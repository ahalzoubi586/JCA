<?php

namespace App\Observers;

use App\Models\Booking;

class BookingObserver
{
    /**
     * Handle the Booking "created" event.
     */
    public function created(Booking $booking): void
    {
        $trip = $booking->trip;
        if ($trip) {
            $trip->increment('booked_seats', $booking->seats_count);
            
            // Auto-update status if full
            if ($trip->booked_seats >= $trip->available_seats) {
                $trip->update(['status' => 'full']);
            }
        }
    }

    /**
     * Handle the Booking "updated" event.
     */
    public function updated(Booking $booking): void
    {
        if ($booking->isDirty('status') && $booking->status === 'cancelled') {
            $trip = $booking->trip;
            if ($trip) {
                $trip->decrement('booked_seats', $booking->seats_count);
                if ($trip->status === 'full') {
                    $trip->update(['status' => 'active']);
                }
            }
        }
    }

    /**
     * Handle the Booking "deleted" event.
     */
    public function deleted(Booking $booking): void
    {
        $trip = $booking->trip;
        if ($trip && $booking->status !== 'cancelled') {
            $trip->decrement('booked_seats', $booking->seats_count);
            if ($trip->status === 'full') {
                $trip->update(['status' => 'active']);
            }
        }
    }

    /**
     * Handle the Booking "restored" event.
     */
    public function restored(Booking $booking): void
    {
        //
    }

    /**
     * Handle the Booking "force deleted" event.
     */
    public function forceDeleted(Booking $booking): void
    {
        //
    }
}
