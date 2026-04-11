<?php

namespace App\Http\Controllers;

use App\Actions\Trip\CreateTripAction;
use App\Http\Requests\StoreTripRequest;
use App\Http\Resources\TripResource;
use App\Http\Resources\BookingResource;
use App\Models\Booking;
use App\Models\Message;
use App\Models\Trip;
use App\Models\Vehicle;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class TripController extends Controller
{
    public function index(Request $request): Response
    {
        $user  = Auth::user();
        $query = Trip::with(['driver', 'vehicle', 'waypoints'])->active();

        // Gender filter
        $query->forGender($user?->gender);

        $query
            ->when($request->filled('from'),      fn($q) => $q->where('from_name', 'like', "%{$request->from}%"))
            ->when($request->filled('to'),        fn($q) => $q->where('to_name',   'like', "%{$request->to}%"))
            ->when($request->filled('date'),      fn($q) => $q->whereDate('departure_time', $request->date))
            ->when($request->filled('max_price'), fn($q) => $q->where('price_per_seat', '<=', $request->max_price))
            ->when($request->boolean('women_only'), fn($q) => $q->where('is_women_only', true));

        return Inertia::render('Trips/Index', [
            'trips'   => TripResource::collection($query->orderBy('departure_time')->paginate(12)),
            'filters' => $request->only(['from', 'to', 'date', 'max_price', 'women_only']),
        ]);
    }

    public function create(): Response
    {
        $this->authorize('create', Trip::class);

        return Inertia::render('Trips/Create', [
            'vehicles' => Vehicle::where('user_id', Auth::id())->where('is_active', true)->get(),
        ]);
    }

    public function store(StoreTripRequest $request, CreateTripAction $action)
    {
        $this->authorize('create', Trip::class);

        $action->execute($request->validated(), Auth::user());

        return redirect()->route('trips.index')->with('success', 'تم نشر رحلتك بنجاح! 🎉');
    }

    public function show(Trip $trip): Response
    {
        $isDriver = $trip->driver_id === Auth::id();

        if ($isDriver) {
            $trip->load(['driver', 'vehicle', 'waypoints', 'bookings.passenger']);
        } else {
            $trip->load(['driver', 'vehicle', 'waypoints', 'confirmedBookings.passenger']);
        }

        $userBooking = Auth::check()
            ? Booking::where('trip_id', $trip->id)
                ->where('passenger_id', Auth::id())
                ->whereIn('status', ['pending', 'confirmed'])
                ->first()
            : null;

        $hadCancelled = Auth::check()
            ? Booking::where('trip_id', $trip->id)
                ->where('passenger_id', Auth::id())
                ->where('status', 'cancelled')
                ->exists()
            : false;

        $isParticipant = $userBooking || $isDriver;

        return Inertia::render('Trips/Show', [
            'trip'                 => new TripResource($trip),
            'userBooking'          => $userBooking ? new BookingResource($userBooking) : null,
            'hadCancelledBooking'  => $hadCancelled,
            'messages'             => $isParticipant
                ? Message::where('trip_id', $trip->id)->with('sender')->get()
                : [],
        ]);
    }

    public function edit(Trip $trip): Response
    {
        $this->authorize('update', $trip);

        return Inertia::render('Trips/Edit', [
            'trip'     => new TripResource($trip),
            'vehicles' => Vehicle::where('user_id', Auth::id())->where('is_active', true)->get(),
        ]);
    }

    public function update(StoreTripRequest $request, Trip $trip)
    {
        $this->authorize('update', $trip);
        $trip->update($request->validated());

        return redirect()->route('trips.show', $trip)->with('success', 'تم تحديث الرحلة. ✅');
    }

    public function destroy(Trip $trip)
    {
        $this->authorize('delete', $trip);

        // Observer handles booking cancellations + notifications
        $trip->update(['status' => 'cancelled']);
        $trip->delete();

        return redirect()->route('my-trips')->with('success', 'تم إلغاء الرحلة.');
    }

    public function myTrips(): Response
    {
        return Inertia::render('Trips/MyTrips', [
            'trips' => TripResource::collection(
                Trip::where('driver_id', Auth::id())
                    ->with(['vehicle', 'confirmedBookings'])
                    ->orderByDesc('departure_time')
                    ->paginate(10)
            ),
        ]);
    }
}
