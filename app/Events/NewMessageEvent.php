<?php

namespace App\Events;

use App\Models\Message;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class NewMessageEvent implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(public Message $message)
    {
        //
    }

    public function broadcastOn(): array
    {
        return [
            new PresenceChannel('trip.' . $this->message->trip_id),
        ];
    }

    public function broadcastAs(): string
    {
        return 'new-message';
    }

    public function broadcastWith(): array
    {
        return [
            'id'         => $this->message->id,
            'trip_id'    => $this->message->trip_id,
            'sender_id'  => $this->message->sender_id,
            'sender'     => [
                'id'         => $this->message->sender->id,
                'name'       => $this->message->sender->name,
                'avatar_url' => $this->message->sender->avatar_url,
            ],
            'body'       => $this->message->body,
            'created_at' => $this->message->created_at->toIso8601String(),
        ];
    }
}
