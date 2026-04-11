<?php

use Illuminate\Support\Facades\Broadcast;
use App\Broadcasting\TripChannel;

// Trip private channel for chat
Broadcast::channel('trip.{trip}', TripChannel::class);

// Private notification channel per user
Broadcast::channel('notifications.{userId}', function ($user, $userId) {
    return (int) $user->id === (int) $userId;
});
