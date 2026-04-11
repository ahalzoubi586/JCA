<?php

namespace App\Http\Controllers;

use App\Actions\Booking\BookTripAction;
use App\Actions\Booking\ConfirmBookingAction;
use App\Actions\Booking\CancelBookingAction;
use App\Actions\Rating\RateUserAction;
use App\Http\Requests\StoreBookingRequest;
use App\Http\Resources\BookingResource;
use App\Models\Booking;
use App\Models\Trip;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class BookingController extends Controller
{
    public function myBookings(): Response
    {
        return Inertia::render('Bookings/Index', [
            'bookings' => BookingResource::collection(
                Booking::where('passenger_id', Auth::id())
                    ->with(['trip.driver', 'trip.vehicle', 'waypoint', 'driverRating'])
                    ->latest()
                    ->paginate(10)
            ),
        ]);
    }

    public function store(StoreBookingRequest $request, Trip $trip, BookTripAction $action)
    {
        $booking = $action->execute($trip, Auth::user(), $request->validated());

        if (in_array($request->payment_method, ['cliq', 'zaincash'])) {
            return redirect()->route('bookings.payment', $booking)
                ->with('success', 'تم تسجيل طلبك! يرجى إتمام الدفع.');
        }

        return redirect()->route('my-bookings')
            ->with('success', '✅ تم إرسال طلب الحجز! سيؤكده السائق قريباً.');
    }

    public function confirm(Booking $booking, ConfirmBookingAction $action)
    {
        $this->authorize('confirm', $booking);
        $action->execute($booking, Auth::user());

        return back()->with('success', '✅ تم تأكيد الحجز وإشعار الراكب!');
    }

    public function cancel(Booking $booking, Request $request, CancelBookingAction $action)
    {
        $this->authorize('cancel', $booking);

        $request->validate(['reason' => 'nullable|string|max:200']);
        $action->execute($booking, Auth::user(), $request->reason);

        return back()->with('success', 'تم إلغاء الحجز.');
    }

    public function rate(Booking $booking, Request $request, RateUserAction $action)
    {
        $request->validate([
            'rating'  => 'required|integer|between:1,5',
            'comment' => 'nullable|string|max:500',
        ]);

        $action->execute($booking, Auth::user(), $request->rating, $request->comment);

        return back()->with('success', 'شكراً على تقييمك! ⭐');
    }

    public function payment(Booking $booking): Response
    {
        abort_unless($booking->passenger_id === Auth::id(), 403);

        return Inertia::render('Bookings/Payment', [
            'booking' => new BookingResource($booking->load('trip.driver')),
        ]);
    }

    public function processPayment(Booking $booking, Request $request)
    {
        abort_unless($booking->passenger_id === Auth::id(), 403);

        $request->validate([
            'payment_method' => 'required|in:cliq,zaincash',
            'transaction_ref' => 'required|image|max:2048',
        ]);

        $booking->update([
            'payment_method'    => $request->payment_method,
            'payment_reference' => \App\Enums\ImageFolder::Payments->store($request->file('transaction_ref')),
            'status'            => 'pending', // Keeps it pending until driver confirms
        ]);

        \App\Models\TripNotification::create([
            'user_id' => $booking->trip->driver_id,
            'type'    => 'payment_uploaded',
            'data'    => [
                'booking_id'     => $booking->id,
                'trip_id'        => $booking->trip_id,
                'passenger_name' => Auth::user()->name,
            ],
        ]);

        return redirect()->route('my-bookings')
            ->with('success', '✅ تم إرسال إثبات الدفع! سيتحقق السائق قريباً.');
    }

    public function board(Trip $trip)
    {
        $bookings = Booking::where('trip_id', $trip->id)
            ->where('passenger_id', Auth::id())
            ->where('status', Booking::STATUS_CONFIRMED)
            ->get();

        if ($bookings->isEmpty()) {
            return redirect()->route('trips.show', $trip)
                ->with('error', '❌ لا يوجد حجز مؤكد لك في هذه الرحلة حالياً.');
        }

        DB::transaction(function () use ($bookings, $trip) {
            foreach ($bookings as $booking) {
                $booking->update(['status' => Booking::STATUS_BOARDED]);
                
                // Release funds to driver
                $trip->driver->wallet->credit(
                    $booking->total_price,
                    "تحصيل حجز الراكب: {$booking->passenger->name} لرحلة #{$trip->id}",
                    $booking
                );
            }

            // Notify driver that boarding was successful and money is in his wallet
            \App\Models\TripNotification::create([
                'user_id' => $trip->driver_id,
                'type'    => 'boarding_confirmed',
                'data'    => [
                    'trip_id' => $trip->id,
                    'passenger_name' => Auth::user()->name,
                ],
            ]);
        });

        return redirect()->route('trips.show', $trip)
            ->with('success', '✅ تم إثبات صعودك للرحلة وتحويل المبلغ للسائق! رحلة سعيدة 🚗');
    }
}
