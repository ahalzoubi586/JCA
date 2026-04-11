<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TripResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'                       => $this->id,
            'driver'                   => new UserResource($this->whenLoaded('driver')),
            'vehicle'                  => $this->whenLoaded('vehicle'),
            'waypoints'                => $this->whenLoaded('waypoints'),
            'confirmed_bookings'       => BookingResource::collection($this->whenLoaded('confirmedBookings')),
            'bookings'                 => BookingResource::collection($this->whenLoaded('bookings')),

            // Location
            'from_lat'                 => (float) $this->from_lat,
            'from_lng'                 => (float) $this->from_lng,
            'from_name'                => $this->from_name,
            'to_lat'                   => (float) $this->to_lat,
            'to_lng'                   => (float) $this->to_lng,
            'to_name'                  => $this->to_name,

            // Timing
            'departure_time'           => $this->departure_time->toIso8601String(),
            'departure_time_formatted' => $this->departure_time_formatted,
            'return_time'              => $this->return_time?->toIso8601String(),

            // Seats & Pricing
            'available_seats'          => (int) $this->available_seats,
            'booked_seats'             => (int) $this->booked_seats,
            'remaining_seats'          => (int) $this->remaining_seats,
            'is_full'                  => $this->is_full,
            'price_per_seat'           => (float) $this->price_per_seat,

            // Flags
            'is_women_only'            => (bool) $this->is_women_only,
            'status'                   => $this->status,
            'status_label'             => $this->status_label,
            'current_user_booking_status' => \Illuminate\Support\Facades\Auth::check() 
                ? \App\Models\Booking::where('trip_id', $this->id)->where('passenger_id', \Illuminate\Support\Facades\Auth::id())->latest()->first()?->status 
                : null,

            // Recurrence
            'recurrence_type'          => $this->recurrence_type,
            'recurrence_days'          => $this->recurrence_days,
            'recurrence_end_date'      => $this->recurrence_end_date?->toDateString(),

            // Extra
            'notes'                    => $this->notes,
            'created_at'               => $this->created_at->toIso8601String(),
            'updated_at'               => $this->updated_at->toIso8601String(),
        ];
    }
}
