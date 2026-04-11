<?php

namespace App\Actions\Booking;

use App\Models\Booking;
use App\Models\TripNotification;
use App\Models\User;
use Illuminate\Support\Facades\DB;

final class ConfirmBookingAction
{
    public function execute(Booking $booking, User $driver): void
    {
        DB::transaction(function () use ($booking, $driver) {
            $booking->update(['status' => 'confirmed', 'confirmed_at' => now()]);

            // Deduct platform commission from driver's wallet (e.g. 10%)
            $commissionRate = config('wasalni.commission_rate', 0.10);
            $commission = $booking->total_price * $commissionRate;
            if ($commission > 0) {
                $driver->wallet()->firstOrCreate(['balance' => 0])->debit(
                    $commission, 
                    "عمولة المنصة على الحجز #{$booking->id}", 
                    $booking
                );
            }

            TripNotification::create([
                'user_id' => $booking->passenger_id,
                'type'    => 'booking_confirmed',
                'data'    => [
                    'booking_id'  => $booking->id,
                    'trip_id'     => $booking->trip_id,
                    'driver_name' => $driver->name,
                ],
            ]);
        });
    }
}
