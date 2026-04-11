<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreTripRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() && $this->user()->isDriver();
    }

    public function rules(): array
    {
        return [
            'vehicle_id'      => 'required|exists:vehicles,id',
            'from_lat'        => 'required|numeric',
            'from_lng'        => 'required|numeric',
            'from_name'       => 'required|string|max:100',
            'to_lat'          => 'required|numeric',
            'to_lng'          => 'required|numeric',
            'to_name'         => 'required|string|max:100',
            'departure_time'  => 'required|date|after_or_equal:' . now()->subMinutes(5)->toDateTimeString(),
            'return_time'     => 'nullable|date|after:departure_time',
            'available_seats' => 'required|integer|min:1',
            'price_per_seat'  => 'required|numeric|min:0.5|max:50',
            'is_women_only'   => 'boolean',
            'recurrence_type' => 'in:none,daily,weekly',
            'recurrence_days' => 'nullable|array',
            'recurrence_end_date' => 'nullable|date|after:departure_time',
            'notes'           => 'nullable|string|max:500',
            
            // For waypoints
            'waypoints'       => 'nullable|array',
            'waypoints.*.name'=> 'required_with:waypoints|string|max:100',
            'waypoints.*.lat' => 'required_with:waypoints|numeric',
            'waypoints.*.lng' => 'required_with:waypoints|numeric',
            'waypoints.*.order_index' => 'integer',
            'waypoints.*.description' => 'nullable|string',
        ];
    }
}
