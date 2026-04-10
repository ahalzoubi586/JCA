<?php

namespace App\Http\Controllers;

use App\Http\Resources\BookingResource;
use App\Http\Resources\NotificationResource;
use App\Http\Resources\TripResource;
use App\Models\Booking;
use App\Models\Trip;
use App\Models\TripNotification;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $user = Auth::user();

        $upcomingTripsAsDriver = Trip::where('driver_id', $user->id)
            ->with(['vehicle', 'confirmedBookings.passenger'])
            ->active()
            ->orderBy('departure_time')
            ->take(5)
            ->get();

        $upcomingBookings = Booking::where('passenger_id', $user->id)
            ->with(['trip.driver', 'trip.vehicle'])
            ->active()
            ->whereHas('trip', fn($q) => $q->where('departure_time', '>', now()))
            ->latest()
            ->take(5)
            ->get();

        $notifications = TripNotification::where('user_id', $user->id)
            ->latest()
            ->take(10)
            ->get();

        $stats = [
            'totalTripsAsDriver' => Trip::where('driver_id', $user->id)->where('status', 'completed')->count(),
            'totalRides'         => Booking::where('passenger_id', $user->id)->where('status', 'completed')->count(),
            'moneySaved'         => Booking::where('passenger_id', $user->id)->where('status', 'completed')->sum('total_price'),
            'ratingAvg'          => $user->rating_avg,
        ];

        return Inertia::render('Dashboard', [
            'upcomingTripsAsDriver' => TripResource::collection($upcomingTripsAsDriver),
            'upcomingBookings'      => BookingResource::collection($upcomingBookings),
            'notifications'         => NotificationResource::collection($notifications),
            'stats'                 => $stats,
        ]);
    }
}

