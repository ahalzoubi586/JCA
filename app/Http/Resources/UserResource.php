<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $initials = collect(explode(' ', $this->name))->map(fn($n) => mb_substr($n, 0, 1))->take(2)->join('');
        
        return [
            'id'          => $this->id,
            'name'        => $this->name,
            'email'       => $this->email,
            'phone'       => ($request->user()?->id === $this->id || $this->show_phone_number) ? $this->phone : null,
            'show_phone_number' => (bool)$this->show_phone_number,
            'gender'      => $this->gender,
            'is_verified' => (bool)$this->is_verified,
            'rating_avg'  => (float)$this->rating_avg,
            'rating_count'=> (int)($this->rating_count ?? 0),
            'avatar_url'  => $this->avatar 
                ? asset('storage/' . $this->avatar) 
                : "https://ui-avatars.com/api/?name=" . urlencode($this->name) . "&background=6366f1&color=fff&size=128&bold=true",
            'initials'    => $initials,
            'is_driver'   => $this->isDriver(),
            'is_passenger'=> $this->isPassenger(),
            'city'        => $this->city,
            'bio'         => $this->bio,
            'roles'       => $this->getRoleNames(),
            'unread_notifications'=> $this->unread_notifications_count,
            'unread_messages'     => $this->unread_messages_count,
        ];
    }
}
