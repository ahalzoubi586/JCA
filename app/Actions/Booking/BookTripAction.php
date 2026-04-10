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
            $booking = Booking::create([
                'trip_id'        => $trip->id,
                'passenger_id'   => $passenger->id,
                'waypoint_id'    => $data['waypoint_id'] ?? null,
                'seats_count'    => $data['seats_count'],
                'total_price'    => $trip->price_per_seat * $data['seats_count'],
                'status'         => 'pending',
                'payment_method' => $data['payment_method'],
            ]);

            TripNotification::create([
                'user_id' => $trip->driver_id,
                'type'    => 'new_booking',
                'data'    => [
                    'booking_id'     => $booking->id,
                    'trip_id'        => $trip->id,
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
