<?php

namespace App\Providers;

use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        \Illuminate\Http\Resources\Json\JsonResource::withoutWrapping();
        Vite::prefetch(concurrency: 3);

        \App\Models\Trip::observe(\App\Observers\TripObserver::class);
        \App\Models\Booking::observe(\App\Observers\BookingObserver::class);
    }
}
