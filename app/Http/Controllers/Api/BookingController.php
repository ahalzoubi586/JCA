<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Trip;
use App\Models\TripNotification;
use App\Http\Resources\BookingResource;
use App\Http\Requests\StoreBookingRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

/**
 * @group Bookings
 *
 * APIs for managing trip bookings.
 */
class BookingController extends Controller
{
    /**
     * Book a trip
     *
     * @bodyParam seats_count int required Number of seats. Example: 1
     * @bodyParam payment_method string required cash, cliq, or zaincash. Example: cash
     * @bodyParam waypoint_id int nullable Optional waypoint ID. Example: null
     */
    public function store(StoreBookingRequest $request, Trip $trip)
    {
        $user           = auth('api')->user();
        $validated      = $request->validated();
        $seatsRequested = $validated['seats_count'];

        if ($trip->remaining_seats < $seatsRequested) {
            return response()->json([
                'message' => 'المقاعد المتاحة (' . $trip->remaining_seats . ') أقل مما طلبت.',
            ], 422);
        }

        if ($trip->is_women_only && $user->gender !== 'female') {
            return response()->json(['message' => 'هذه الرحلة للسيدات فقط.'], 403);
        }

        $booking = DB::transaction(function () use ($trip, $user, $validated, $seatsRequested) {
            $bk = Booking::create([
                'trip_id'        => $trip->id,
                'passenger_id'   => $user->id,
                'waypoint_id'    => $validated['waypoint_id'] ?? null,
                'seats_count'    => $seatsRequested,
                'total_price'    => $trip->price_per_seat * $seatsRequested,
                'status'         => 'pending',
                'payment_method' => $validated['payment_method'],
            ]);

            TripNotification::create([
                'user_id' => $trip->driver_id,
                'type'    => 'new_booking',
                'data'    => [
                    'booking_id'     => $bk->id,
                    'trip_id'        => $trip->id,
                    'passenger_name' => $user->name,
                    'seats'          => $seatsRequested,
                ],
            ]);

            return $bk;
        });

        return response()->json([
            'message' => 'تم إرسال طلب الحجز! سيتصل بك السائق لتأكيده.',
            'data'    => new BookingResource($booking),
        ], 201);
    }

    /**
     * Get passenger's own bookings
     */
    public function myBookings()
    {
        $bookings = Booking::where('passenger_id', auth('api')->id())
            ->with(['trip.driver', 'trip.vehicle', 'waypoint', 'driverRating'])
            ->orderBy('created_at', 'desc')
            ->paginate(10);

        return BookingResource::collection($bookings);
    }

    /**
     * Confirm a booking (driver only)
     */
    public function confirm(Booking $booking)
    {
        abort_unless($booking->trip->driver_id === auth('api')->id(), 403);

        $booking->update(['status' => 'confirmed', 'confirmed_at' => now()]);

        TripNotification::create([
            'user_id' => $booking->passenger_id,
            'type'    => 'booking_confirmed',
            'data'    => [
                'booking_id'  => $booking->id,
                'trip_id'     => $booking->trip_id,
                'driver_name' => auth('api')->user()->name,
            ],
        ]);

        return response()->json(['message' => 'تم تأكيد الحجز!', 'data' => new BookingResource($booking->fresh())]);
    }

    /**
     * Cancel a booking (passenger or driver)
     */
    public function cancel(Booking $booking, Request $request)
    {
        $user      = auth('api')->user();
        $isDriver  = $booking->trip->driver_id === $user->id;
        $isPassenger = $booking->passenger_id === $user->id;

        abort_unless($isDriver || $isPassenger, 403);

        $validated = $request->validate(['reason' => 'nullable|string|max:200']);

        DB::transaction(function () use ($booking, $validated, $isDriver) {
            $booking->update([
                'status'              => 'cancelled',
                'cancelled_at'        => now(),
                'cancellation_reason' => $validated['reason'] ?? null,
            ]);

            $notifyUserId = $isDriver ? $booking->passenger_id : $booking->trip->driver_id;
            TripNotification::create([
                'user_id' => $notifyUserId,
                'type'    => 'booking_cancelled',
                'data'    => ['booking_id' => $booking->id, 'trip_id' => $booking->trip_id],
            ]);
        });

        return response()->json(['message' => 'تم إلغاء الحجز.']);
    }
}
