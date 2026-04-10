<?php

namespace App\Actions\Booking;

use App\Models\Booking;
use App\Models\TripNotification;
use App\Models\User;
use Illuminate\Support\Facades\DB;

final class CancelBookingAction
{
    public function execute(Booking $booking, User $cancelledBy, ?string $reason = null): void
    {
        $isDriver = $booking->trip->driver_id === $cancelledBy->id;

        DB::transaction(function () use ($booking, $cancelledBy, $reason, $isDriver) {
            $booking->update([
                'status'              => 'cancelled',
                'cancelled_at'        => now(),
                'cancellation_reason' => $reason ?? ($isDriver ? 'قرار السائق' : 'قرار الراكب'),
            ]);

            // Restore seat count
            $booking->trip->decrement('booked_seats', $booking->seats_count);
            $booking->trip->refresh();

            if ($booking->trip->status === 'full' && !$booking->trip->is_full) {
                $booking->trip->update(['status' => 'active']);
            }

            // Notify the other party
            TripNotification::create([
                'user_id' => $isDriver ? $booking->passenger_id : $booking->trip->driver_id,
                'type'    => 'booking_cancelled',
                'data'    => [
                    'booking_id' => $booking->id,
                    'trip_id'    => $booking->trip_id,
                    'by'         => $isDriver ? 'driver' : 'passenger',
                    'reason'     => $reason,
                ],
            ]);
        });
    }
}
