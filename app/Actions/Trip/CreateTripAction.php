<?php

namespace App\Actions\Trip;

use App\Models\Trip;
use App\Models\TripWaypoint;
use App\Models\User;
use Illuminate\Support\Facades\DB;

final class CreateTripAction
{
    public function execute(array $data, User $driver): Trip
    {
        return DB::transaction(function () use ($data, $driver) {
            $trip = Trip::create([
                'driver_id'        => $driver->id,
                'vehicle_id'       => $data['vehicle_id'],
                'from_name'        => $data['from_name'],
                'to_name'          => $data['to_name'],
                'from_governorate' => $data['from_governorate'] ?? null,
                'to_governorate'   => $data['to_governorate'] ?? null,
                'from_lat'         => $data['from_lat'],
                'from_lng'         => $data['from_lng'],
                'to_lat'           => $data['to_lat'],
                'to_lng'           => $data['to_lng'],
                'departure_time'   => $data['departure_time'],
                'return_time'      => $data['return_time'] ?? null,
                'available_seats'  => $data['available_seats'],
                'booked_seats'     => 0,
                'price_per_seat'   => $data['price_per_seat'],
                'is_women_only'    => $data['is_women_only'] ?? false,
                'recurrence_type'  => $data['recurrence_type'] ?? 'none',
                'recurrence_days'  => $data['recurrence_days'] ?? null,
                'recurrence_end_date' => $data['recurrence_end_date'] ?? null,
                'notes'            => $data['notes'] ?? null,
                'status'           => 'active',
            ]);

            // Broadcast to real-time channels
            event(new \App\Events\TripCreatedEvent($trip));

            if (!empty($data['waypoints'])) {
                foreach ($data['waypoints'] as $index => $wp) {
                    TripWaypoint::create([
                        'trip_id'     => $trip->id,
                        'name'        => $wp['name'],
                        'description' => $wp['description'] ?? null,
                        'lat'         => $wp['lat'],
                        'lng'         => $wp['lng'],
                        'order'       => $index,
                    ]);
                }
            }

            return $trip->load(['driver', 'vehicle', 'waypoints']);
        });
    }
}
