<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Trip;
use App\Models\TripWaypoint;
use App\Models\Vehicle;
use App\Http\Resources\TripResource;
use App\Http\Requests\StoreTripRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

/**
 * @group Trips
 *
 * APIs for creating, browsing, and managing carpooling trips.
 */
class TripController extends Controller
{
    /**
     * List available trips
     *
     * Returns paginated list of active upcoming trips.
     * Automatically hides women-only trips from male users.
     *
     * @queryParam from string Filter by origin location name. Example: عمان
     * @queryParam to string Filter by destination name. Example: الزرقاء
     * @queryParam date date Filter by departure date. Example: 2025-05-20
     * @queryParam max_price number Filter by maximum price per seat. Example: 3.5
     * @queryParam women_only boolean Show only women-only trips. Example: true
     */
    public function index(Request $request)
    {
        $user  = auth('api')->user();
        $query = Trip::with(['driver', 'vehicle', 'waypoints'])->active();

        if ($user?->gender === 'male') {
            $query->where('is_women_only', false);
        }

        if ($request->filled('from')) {
            $query->where('from_name', 'like', '%' . $request->from . '%');
        }
        if ($request->filled('to')) {
            $query->where('to_name', 'like', '%' . $request->to . '%');
        }
        if ($request->filled('date')) {
            $query->whereDate('departure_time', $request->date);
        }
        if ($request->filled('max_price')) {
            $query->where('price_per_seat', '<=', $request->max_price);
        }
        if ($request->boolean('women_only')) {
            $query->where('is_women_only', true);
        }

        return TripResource::collection($query->orderBy('departure_time')->paginate(15));
    }

    /**
     * Geo-search trips by coordinates
     *
     * Find trips near given origin and destination coordinates using PostGIS.
     *
     * @bodyParam from_lat float required Starting latitude. Example: 31.9539
     * @bodyParam from_lng float required Starting longitude. Example: 35.9106
     * @bodyParam to_lat float required Destination latitude. Example: 32.5514
     * @bodyParam to_lng float required Destination longitude. Example: 35.8515
     * @bodyParam radius_km float Search radius in km (default 5). Example: 10
     */
    public function search(Request $request)
    {
        $request->validate([
            'from_lat'  => 'required|numeric|between:-90,90',
            'from_lng'  => 'required|numeric|between:-180,180',
            'to_lat'    => 'required|numeric|between:-90,90',
            'to_lng'    => 'required|numeric|between:-180,180',
            'radius_km' => 'nullable|numeric|min:1|max:50',
        ]);

        $radius = $request->radius_km ?? 5;

        $trips = Trip::active()
            ->with(['driver', 'vehicle', 'waypoints'])
            ->searchRoute(
                $request->from_lat, $request->from_lng,
                $request->to_lat,   $request->to_lng,
                $radius
            )
            ->orderBy('departure_time')
            ->get();

        return TripResource::collection($trips);
    }

    /**
     * Create a new trip
     */
    public function store(StoreTripRequest $request)
    {
        $validated = $request->validated();

        $vehicle = Vehicle::where('id', $validated['vehicle_id'])
            ->where('user_id', Auth::id())
            ->firstOrFail();

        $trip = DB::transaction(function () use ($validated) {
            $trip = Trip::create([
                ...$validated,
                'driver_id'       => Auth::id(),
                'booked_seats'    => 0,
                'status'          => 'active',
                'is_women_only'   => $validated['is_women_only'] ?? false,
                'recurrence_type' => $validated['recurrence_type'] ?? 'none',
                'recurrence_days' => $validated['recurrence_days'] ?? null,
            ]);

            if (!empty($validated['waypoints'])) {
                foreach ($validated['waypoints'] as $i => $wp) {
                    TripWaypoint::create([
                        'trip_id'     => $trip->id,
                        'name'        => $wp['name'],
                        'description' => $wp['description'] ?? null,
                        'lat'         => $wp['lat'],
                        'lng'         => $wp['lng'],
                        'order'       => $i,
                    ]);
                }
            }

            return $trip;
        });

        return new TripResource($trip->load(['driver', 'vehicle', 'waypoints']));
    }

    /**
     * Get trip details
     */
    public function show(Trip $trip)
    {
        $trip->load(['driver', 'vehicle', 'waypoints', 'confirmedBookings.passenger']);
        return new TripResource($trip);
    }

    /**
     * Update a trip (driver only)
     */
    public function update(StoreTripRequest $request, Trip $trip)
    {
        abort_unless($trip->driver_id === Auth::id(), 403);
        $trip->update($request->validated());
        return new TripResource($trip->fresh(['driver', 'vehicle', 'waypoints']));
    }

    /**
     * Cancel/delete a trip (driver only)
     */
    public function destroy(Trip $trip)
    {
        abort_unless($trip->driver_id === Auth::id(), 403);

        $trip->update(['status' => 'cancelled']);
        $trip->delete();

        return response()->json(['message' => 'تم إلغاء الرحلة بنجاح.']);
    }

    /**
     * Get driver's own trips
     */
    public function myTrips(Request $request)
    {
        $trips = Trip::where('driver_id', Auth::id())
            ->with(['vehicle', 'confirmedBookings'])
            ->orderBy('departure_time', 'desc')
            ->paginate(10);

        return TripResource::collection($trips);
    }
}
