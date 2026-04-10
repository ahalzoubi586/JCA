<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BookingResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'                   => $this->id,
            'trip_id'              => $this->trip_id,
            'passenger_id'         => $this->passenger_id,

            // Related (lazy loaded)
            'trip'                 => new TripResource($this->whenLoaded('trip')),
            'passenger'            => new UserResource($this->whenLoaded('passenger')),
            'waypoint'             => $this->whenLoaded('waypoint'),

            // Booking details
            'seats_count'          => (int) $this->seats_count,
            'total_price'          => (float) $this->total_price,

            // Payment
            'payment_method'       => $this->payment_method,
            'payment_method_label' => $this->payment_method_label,
            'payment_reference'    => $this->payment_reference,

            // Status
            'status'               => $this->status,
            'status_label'         => $this->status_label,

            // Timestamps
            'confirmed_at'         => $this->confirmed_at?->toIso8601String(),
            'cancelled_at'         => $this->cancelled_at?->toIso8601String(),
            'cancellation_reason'  => $this->cancellation_reason,
            'created_at'           => $this->created_at->toIso8601String(),

            // Rating
            'driver_rating'        => $this->whenLoaded('driverRating', fn() => $this->driverRating?->rating),
        ];
    }
}
