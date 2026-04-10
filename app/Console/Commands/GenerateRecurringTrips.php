<?php

namespace App\Console\Commands;

use App\Models\Trip;
use Carbon\Carbon;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class GenerateRecurringTrips extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'trips:generate-recurring';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Generate next instances for recurring trips';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        // Get recurring trips that are active and have a recurrence type.
        // We look for parent trips where we might need to spawn tomorrow's trip.
        $trips = Trip::where('status', 'active')
            ->whereIn('recurrence_type', ['daily', 'weekly'])
            ->whereDate('departure_time', '>=', now()) // only valid current recurring trips
            ->get();

        $count = 0;
        foreach ($trips as $trip) {
            if ($trip->recurrence_end_date && Carbon::parse($trip->recurrence_end_date)->isBefore(now())) {
                continue;
            }

            $nextDeparture = Carbon::parse($trip->departure_time);
            
            if ($trip->recurrence_type === 'daily') {
                $nextDeparture->addDay();
            } elseif ($trip->recurrence_type === 'weekly') {
                if (empty($trip->recurrence_days)) {
                    $nextDeparture->addWeek();
                } else {
                    $days = $trip->recurrence_days; 
                    do {
                        $nextDeparture->addDay();
                    } while (!in_array($nextDeparture->dayOfWeek, $days) && $nextDeparture->diffInDays($trip->departure_time) <= 8);
                }
            }
            
            // Limit generation to only 1-2 days in advance so we don't spam the DB
            if ($nextDeparture->diffInDays(now()) > 3) {
                continue; 
            }

            $exists = Trip::where('driver_id', $trip->driver_id)
                ->where('from_name', $trip->from_name)
                ->where('to_name', $trip->to_name)
                ->where('departure_time', $nextDeparture)
                ->exists();
                
            if (!$exists && $nextDeparture->isFuture()) {
                DB::transaction(function () use ($trip, $nextDeparture, &$count) {
                    $newTrip = $trip->replicate();
                    $newTrip->departure_time = $nextDeparture;
                    if ($trip->return_time) {
                        $diff = Carbon::parse($trip->departure_time)->diffInMinutes(Carbon::parse($trip->return_time));
                        $newTrip->return_time = $nextDeparture->copy()->addMinutes($diff);
                    }
                    $newTrip->booked_seats = 0;
                    $newTrip->save();

                    foreach ($trip->waypoints as $waypoint) {
                        $newWaypoint = $waypoint->replicate();
                        $newWaypoint->trip_id = $newTrip->id;
                        $newWaypoint->save();
                    }
                    $count++;
                });
            }
        }

        $this->info("Successfully generated {$count} recurring trips.");
    }
}
