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
        return [
            'id'          => $this->id,
            'name'        => $this->name,
            'email'       => $this->email,
            'phone'       => $this->phone,
            'role'        => $this->role,
            'gender'      => $this->gender,
            'is_verified' => $this->is_verified,
            'rating_avg'  => $this->rating_avg,
            'avatar_url'  => $this->avatar_url ?? "https://ui-avatars.com/api/?name=" . urlencode($this->name) . "&background=6366f1&color=fff",
            'roles'               => $this->getRoleNames(),
            'unread_notifications'=> $this->unread_notifications_count,
        ];
    }
}
