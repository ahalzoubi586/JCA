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

        // Combine both queries to avoid duplicates
        $allTrips = Trip::where(function($q) use ($user) {
            $q->where('driver_id', $user->id)
              ->orWhereHas('bookings', function($bq) use ($user) {
                  $bq->where('passenger_id', $user->id)->whereIn('status', ['confirmed', 'pending']);
              });
        })
        ->with(['latestMessage.sender', 'driver'])
        ->get();

        $chats = $allTrips->map(function($trip) use ($user) {
            // Calculate unread count based on current user's role in this specific trip
            if ($trip->driver_id == $user->id) {
                $unread = $trip->messages()
                    ->where('sender_id', '!=', $user->id)
                    ->where(function($q) use ($trip) {
                        if ($trip->driver_last_read_at) {
                            $q->where('created_at', '>', $trip->driver_last_read_at);
                        }
                    })->count();
            } else {
                $booking = $trip->bookings()->where('passenger_id', $user->id)->first();
                $unread = $trip->messages()
                    ->where('sender_id', '!=', $user->id)
                    ->where(function($q) use ($booking) {
                        if ($booking && $booking->last_read_at) {
                            $q->where('created_at', '>', $booking->last_read_at);
                        }
                    })->count();
            }

            return [
                'id'               => $trip->id,
                'from_name'        => $trip->getTranslation('from_name', app()->getLocale()),
                'to_name'          => $trip->getTranslation('to_name', app()->getLocale()),
                'unread_count'     => $unread,
                'latestMessage'    => $trip->latestMessage ? [
                    'body'           => $trip->latestMessage->body,
                    'created_at'     => $trip->latestMessage->created_at?->toIso8601String(),
                    'time_formatted' => $trip->latestMessage->created_at?->format('h:i A'),
                    'sender'         => [
                        'name' => $trip->latestMessage->sender?->name
                    ]
                ] : null
            ];
        })
        ->filter(fn($chat) => $chat['latestMessage'] != null)
        ->sortByDesc(fn($chat) => $chat['latestMessage']['created_at'])
        ->values();

        return Inertia::render('Chats/Index', [
            'chats' => $chats
        ]);
    }

    public function markRead(Trip $trip)
    {
        $user = Auth::user();
        $now = now();

        if ($trip->driver_id == $user->id) {
            $trip->driver_last_read_at = $now;
            $trip->save();
        } else {
            $booking = Booking::where('trip_id', $trip->id)
                ->where('passenger_id', $user->id)
                ->whereIn('status', ['confirmed', 'pending'])
                ->first();
            
            if ($booking) {
                $booking->last_read_at = $now;
                $booking->save();
            }
        }

        if (request()->wantsJson()) {
            return response()->json(['success' => true]);
        }

        return back();
    }
}
