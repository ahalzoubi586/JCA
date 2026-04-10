<?php

namespace App\Events;

use App\Models\TripNotification;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class NewNotificationEvent implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(public TripNotification $notification)
    {
        //
    }

    public function broadcastOn(): array
    {
        // Private channel per user
        return [
            new PrivateChannel('notifications.' . $this->notification->user_id),
        ];
    }

    public function broadcastAs(): string
    {
        return 'new-notification';
    }

    public function broadcastWith(): array
    {
        $data = is_string($this->notification->data)
            ? json_decode($this->notification->data, true)
            : $this->notification->data;

        return [
            'id'         => $this->notification->id,
            'type'       => $this->notification->type,
            'data'       => $data,
            'created_at' => $this->notification->created_at->toIso8601String(),
        ];
    }
}
