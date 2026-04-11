<?php

namespace App\Http\Controllers;

use App\Models\Trip;
use App\Models\Booking;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Support\Facades\Auth;

class ChatController extends Controller
{
    public function index(): Response
    {
        $user = Auth::user();

        // 1. Trips where I am driver
        $driverTrips = Trip::where('driver_id', $user->id)
            ->with(['latestMessage.sender'])
            ->get()
            ->map(function($trip) use ($user) {
                $trip->unread_count = $trip->messages()
                    ->where('sender_id', '!=', $user->id)
                    ->where(function($q) use ($trip) {
                        if ($trip->driver_last_read_at) {
                            $q->where('created_at', '>', $trip->driver_last_read_at);
                        }
                    })->count();
                return $trip;
            })
            ->filter(fn($t) => $t->latestMessage != null);

        // 2. Trips where I am passenger
        $passengerTrips = Trip::whereHas('bookings', function($q) use ($user) {
            $q->where('passenger_id', $user->id)->whereIn('status', ['confirmed', 'pending']);
        })
        ->with(['latestMessage.sender', 'driver'])
        ->get()
        ->map(function($trip) use ($user) {
            $booking = $trip->bookings()->where('passenger_id', $user->id)->first();
            $trip->unread_count = $trip->messages()
                ->where('sender_id', '!=', $user->id)
                ->where(function($q) use ($booking) {
                    if ($booking && $booking->last_read_at) {
                        $q->where('created_at', '>', $booking->last_read_at);
                    }
                })->count();
            return $trip;
        })
        ->filter(fn($t) => $t->latestMessage != null);

        return Inertia::render('Chats/Index', [
            'chats' => $driverTrips->concat($passengerTrips)->sortByDesc('latestMessage.created_at')->values()
        ]);
    }

    public function markRead(Trip $trip)
    {
        $user = Auth::user();
        $now = now();

        if ($trip->driver_id === $user->id) {
            $trip->update(['driver_last_read_at' => $now]);
        } else {
            $booking = Booking::where('trip_id', $trip->id)
                ->where('passenger_id', $user->id)
                ->whereIn('status', ['confirmed', 'pending'])
                ->first();
            
            if ($booking) {
                $booking->update(['last_read_at' => $now]);
            }
        }

        return response()->json(['success' => true]);
    }
}
