<?php

namespace App\Actions\Booking;

use App\Models\Booking;
use App\Models\Trip;
use App\Models\TripNotification;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class BookTripAction
{
    public function execute(Trip $trip, User $passenger, array $data): Booking
    {
        $this->assertEligible($trip, $passenger, $data['seats_count']);

        return DB::transaction(function () use ($trip, $passenger, $data) {
            // Lock the trip row to prevent race conditions
            $lockedTrip = Trip::where('id', $trip->id)->lockForUpdate()->first();

            if ($lockedTrip->booked_seats + $data['seats_count'] > $lockedTrip->available_seats) {
                throw ValidationException::withMessages(['seats_count' => 'لا توجد مقاعد متاحة تكفي طلبك.']);
            }

            $booking = Booking::create([
                'trip_id'        => $lockedTrip->id,
                'passenger_id'   => $passenger->id,
                'waypoint_id'    => $data['waypoint_id'] ?? null,
                'seats_count'    => $data['seats_count'],
                'total_price'    => $lockedTrip->price_per_seat * $data['seats_count'],
                'status'         => 'confirmed', // Auto-confirm since they paid
                'payment_method' => 'wallet',
            ]);

            // Debit Wallet (Money is now held in escrow by the platform)
            $passenger->wallet->debit(
                $booking->total_price, 
                "حجز مقاعد في رحلة #{$lockedTrip->id}",
                $booking
            );

            // Atomic increment
            $lockedTrip->increment('booked_seats', $data['seats_count']);

            // Mark as full if needed
            if ($lockedTrip->booked_seats >= $lockedTrip->available_seats) {
                $lockedTrip->update(['status' => 'full']);
            }

            TripNotification::create([
                'user_id' => $lockedTrip->driver_id,
                'type'    => 'new_booking',
                'data'    => [
                    'booking_id'     => $booking->id,
                    'trip_id'        => $lockedTrip->id,
                    'passenger_name' => $passenger->name,
                    'seats'          => $data['seats_count'],
                ],
            ]);

            return $booking;
        });
    }

    private function assertEligible(Trip $trip, User $passenger, int $seats): void
    {
        if ($trip->driver_id === $passenger->id) {
            throw ValidationException::withMessages(['trip' => 'لا يمكنك حجز رحلتك الخاصة.']);
        }

        // Validate Wallet Balance
        $totalPrice = $trip->price_per_seat * $seats;
        if (!$passenger->wallet || $passenger->wallet->balance < $totalPrice) {
            throw ValidationException::withMessages(['wallet' => 'رصيد المحفظة غير كافٍ. يرجى الشحن للمتابعة.']);
        }

        if ($trip->is_women_only && $passenger->gender !== 'female') {
            throw ValidationException::withMessages(['trip' => 'هذه الرحلة للسيدات فقط.']);
        }
        if ($trip->remaining_seats < $seats) {
            throw ValidationException::withMessages(['seats_count' => "المقاعد المتاحة ({$trip->remaining_seats}) أقل مما طلبت."]);
        }
        if (Booking::alreadyBookedBy($passenger->id, $trip->id)) {
            throw ValidationException::withMessages(['trip' => 'لقد حجزت في هذه الرحلة مسبقاً.']);
        }
    }
}
