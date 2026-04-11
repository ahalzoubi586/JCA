<?php

namespace App\Http\Controllers;

use App\Events\NewMessageEvent;
use App\Http\Resources\MessageResource;
use App\Models\Booking;
use App\Models\Message;
use App\Models\Trip;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class MessageController extends Controller
{
    public function store(Request $request, Trip $trip): JsonResponse
    {
        $this->authorizeParticipant($trip);

        if (in_array($trip->status, ['completed', 'cancelled'])) {
            return response()->json(['message' => 'لا يمكن إرسال رسائل لهذه الرحلة لأنها منتهية أو ملغاة.'], 403);
        }

        $request->validate(['body' => 'required|string|max:500|min:1']);

        $message = Message::create([
            'trip_id'   => $trip->id,
            'sender_id' => Auth::id(),
            'body'      => $request->body,
        ]);

        $message->load(['sender', 'trip']);

        // 1. Live presence broadcast (to those currently on the chat page)
        broadcast(new \App\Events\MessageSent($message))->toOthers();

        // 2. Global notification broadcast (to participants not on the chat page)
        $participants = $trip->bookings()
            ->whereIn('status', ['confirmed', 'pending'])
            ->pluck('passenger_id')
            ->push($trip->driver_id)
            ->reject(fn($id) => $id == Auth::id())
            ->unique();

        foreach($participants as $recipientId) {
            broadcast(new \App\Events\NewMessageNotification($message, $recipientId))->toOthers();
        }

        return response()->json(new MessageResource($message));
    }

    public function poll(Trip $trip, Request $request): JsonResponse
    {
        $this->authorizeParticipant($trip);

        $messages = Message::where('trip_id', $trip->id)
            ->where('id', '>', (int) $request->input('since', 0))
            ->with('sender')
            ->orderBy('created_at')
            ->get();

        return response()->json(MessageResource::collection($messages));
    }

    private function authorizeParticipant(Trip $trip): void
    {
        $isDriver    = $trip->driver_id === Auth::id();
        $isPassenger = Booking::where('trip_id', $trip->id)
            ->where('passenger_id', Auth::id())
            ->whereIn('status', ['confirmed', 'pending'])
            ->exists();

        abort_unless($isDriver || $isPassenger, 403, 'يجب أن تكون مشاركاً في الرحلة للدردشة.');
    }
}
