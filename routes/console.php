<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

// Generate recurring trips every day at 1am
Schedule::command('trips:generate-recurring')->dailyAt('01:00');

// Auto-complete trips that have passed their departure time + 1 hour
Schedule::call(function () {
    \App\Models\Trip::where('status', 'active')
        ->where('departure_time', '<', now()->subHour())
        ->each(function ($trip) {
            $trip->update(['status' => 'completed']);
            // Mark all confirmed bookings as completed
            $trip->bookings()->where('status', 'confirmed')->update(['status' => 'completed']);
        });
})->hourly()->name('auto-complete-trips');

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');
