<?php

namespace App\Events;

use App\Models\Trip;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class TripCreatedEvent implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $trip;

    public function __construct(Trip $trip)
    {
        $this->trip = $trip->load(['driver', 'vehicle']);
    }

    public function broadcastOn(): array
    {
        return [
            new Channel('public-trips'),
            new Channel("governorate-{$this->trip->from_governorate}"),
            new Channel("governorate-{$this->trip->to_governorate}"),
        ];
    }

    public function broadcastAs(): string
    {
        return 'trip.created';
    }
}
