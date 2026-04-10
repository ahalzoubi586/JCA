<?php

namespace App\Actions\Rating;

use App\Models\Booking;
use App\Models\Rating;
use App\Models\TripNotification;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class RateUserAction
{
    public function execute(Booking $booking, User $rater, int $rating, ?string $comment): Rating
    {
        $this->assertCanRate($booking, $rater);

        return DB::transaction(function () use ($booking, $rater, $rating, $comment) {
            $isPassenger = $booking->passenger_id === $rater->id;
            $rateeId     = $isPassenger ? $booking->trip->driver_id : $booking->passenger_id;
            $type        = $isPassenger ? 'passenger_to_driver' : 'driver_to_passenger';

            $ratingModel = Rating::create([
                'booking_id' => $booking->id,
                'rater_id'   => $rater->id,
                'ratee_id'   => $rateeId,
                'rating'     => $rating,
                'comment'    => $comment,
                'type'       => $type,
            ]);

            // Update ratee's aggregate rating
            $ratee = User::find($rateeId);
            $ratee->update([
                'rating_avg'   => round($ratee->ratingsReceived()->avg('rating'), 2),
                'rating_count' => $ratee->ratingsReceived()->count(),
            ]);

            // Notify ratee
            TripNotification::create([
                'user_id' => $rateeId,
                'type'    => 'rating_received',
                'data'    => [
                    'rating'  => $rating,
                    'from'    => $rater->name,
                    'trip_id' => $booking->trip_id,
                ],
            ]);

            return $ratingModel;
        });
    }

    private function assertCanRate(Booking $booking, User $rater): void
    {
        if ($booking->status !== 'completed') {
            throw ValidationException::withMessages(['booking' => 'يمكن التقييم فقط بعد اكتمال الرحلة.']);
        }

        $isPassenger = $booking->passenger_id === $rater->id;
        $isDriver    = $booking->trip->driver_id === $rater->id;

        if (!$isPassenger && !$isDriver) {
            throw ValidationException::withMessages(['booking' => 'غير مصرح لك بالتقييم.']);
        }

        $alreadyRated = Rating::where('booking_id', $booking->id)
            ->where('rater_id', $rater->id)
            ->exists();

        if ($alreadyRated) {
            throw ValidationException::withMessages(['booking' => 'لقد قيّمت هذه الرحلة مسبقاً.']);
        }
    }
}
