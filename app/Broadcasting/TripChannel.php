<?php

namespace App\Broadcasting;

use App\Models\Booking;
use App\Models\Trip;
use App\Models\User;

class TripChannel
{
    /**
     * Create a new channel instance.
     */
    public function __construct()
    {
        //
    }

    /**
     * Authenticate the user's access to the channel.
     * Only the driver or confirmed passengers can join the trip presence channel.
     */
    public function join(User $user, Trip $trip): array|bool
    {
        $isDriver = $trip->driver_id === $user->id;

        $isPassenger = Booking::where('trip_id', $trip->id)
            ->where('passenger_id', $user->id)
            ->whereIn('status', ['confirmed', 'pending'])
            ->exists();

        if (!$isDriver && !$isPassenger) {
            return false;
        }

        return [
            'id'         => $user->id,
            'name'       => $user->name,
            'avatar_url' => $user->avatar_url,
            'role'       => $isDriver ? 'driver' : 'passenger',
        ];
    }
}
