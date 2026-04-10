<?php

namespace App\Policies;

use App\Models\Booking;
use App\Models\User;

class BookingPolicy
{
    /** Only the trip's driver can confirm a pending booking */
    public function confirm(User $user, Booking $booking): bool
    {
        return $user->id === $booking->trip->driver_id
            && $booking->status === Booking::STATUS_PENDING;
    }

    /** Driver or the passenger themselves can cancel */
    public function cancel(User $user, Booking $booking): bool
    {
        $isDriver    = $user->id === $booking->trip->driver_id;
        $isPassenger = $user->id === $booking->passenger_id;

        return ($isDriver || $isPassenger)
            && in_array($booking->status, [Booking::STATUS_PENDING, Booking::STATUS_CONFIRMED]);
    }
}
