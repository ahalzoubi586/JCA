<?php

use Illuminate\Support\Facades\Broadcast;
use App\Broadcasting\TripChannel;

// Trip presence channel — for group chat
Broadcast::channel('trip.{tripId}', TripChannel::class);

// Private notification channel per user
Broadcast::channel('notifications.{userId}', function ($user, $userId) {
    return (int) $user->id === (int) $userId;
});
