<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\TripController;
use App\Http\Controllers\Api\BookingController;

/*
|--------------------------------------------------------------------------
| Mobile App API Routes (JWT Auth)
|--------------------------------------------------------------------------
| Base URL: /api
| Auth: JWT Bearer Token
*/

// ── Public: Auth ─────────────────────────────────────────────────────────────
Route::prefix('auth')->group(function () {
    Route::post('login',    [AuthController::class, 'login']);
    Route::post('register', [AuthController::class, 'register']);
    Route::post('refresh',  [AuthController::class, 'refresh']);
});

// ── Protected: Requires JWT ───────────────────────────────────────────────────
Route::middleware('auth:api')->group(function () {

    // ── Auth ──────────────────────────────────────────────────────────────────
    Route::post('auth/logout', [AuthController::class, 'logout']);
    Route::get('auth/me',      [AuthController::class, 'me']);

    // ── Trips ─────────────────────────────────────────────────────────────────
    Route::get('trips',            [TripController::class, 'index']);   // list with filters
    Route::get('trips/search',     [TripController::class, 'search']);  // PostGIS geo search
    Route::post('trips',           [TripController::class, 'store']);
    Route::get('trips/{trip}',     [TripController::class, 'show']);
    Route::put('trips/{trip}',     [TripController::class, 'update']);
    Route::delete('trips/{trip}',  [TripController::class, 'destroy']);
    Route::get('my-trips',         [TripController::class, 'myTrips']);

    // ── Bookings ──────────────────────────────────────────────────────────────
    Route::post('trips/{trip}/book',          [BookingController::class, 'store']);
    Route::get('my-bookings',                 [BookingController::class, 'myBookings']);
    Route::post('bookings/{booking}/confirm', [BookingController::class, 'confirm']);
    Route::post('bookings/{booking}/cancel',  [BookingController::class, 'cancel']);

    // ── Ratings ───────────────────────────────────────────────────────────────
    Route::post('bookings/{booking}/rate-driver',    [\App\Http\Controllers\RatingController::class, 'rateDriver']);
    Route::post('bookings/{booking}/rate-passenger', [\App\Http\Controllers\RatingController::class, 'ratePassenger']);

    // ── Notifications ─────────────────────────────────────────────────────────
    Route::get('notifications',                           [\App\Http\Controllers\NotificationController::class, 'index']);
    Route::get('notifications/unread-count',              [\App\Http\Controllers\NotificationController::class, 'unreadCount']);
    Route::post('notifications/mark-all-read',            [\App\Http\Controllers\NotificationController::class, 'markAllRead']);
    Route::post('notifications/{notification}/mark-read', [\App\Http\Controllers\NotificationController::class, 'markRead']);

    // ── Profile / User ────────────────────────────────────────────────────────
    Route::get('profile',    fn() => response()->json(new \App\Http\Resources\UserResource(auth()->user())));
    Route::patch('profile',  [\App\Http\Controllers\ProfileController::class, 'update']);
});
