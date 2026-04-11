<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreBookingRequest extends FormRequest
{
    public function authorize(): bool
    {
        $trip = $this->route('trip');
        $user = $this->user();

        $existing = \App\Models\Booking::where('trip_id', $trip->id)
            ->where('passenger_id', $user->id)
            ->whereIn('status', ['pending', 'confirmed'])
            ->exists();

        if ($existing || $trip->driver_id === $user->id || ($trip->is_women_only && $user->gender === 'male')) {
            return false;
        }

        return true;
    }

    public function rules(): array
    {
        $trip = $this->route('trip');
        return [
            'seats_count'    => 'required|integer|min:1|max:' . ($trip->remaining_seats ?? 4),
            'payment_method' => 'required|in:cash,cliq,zaincash',
            'waypoint_id'    => 'nullable|exists:trip_waypoints,id',
        ];
    }
}
