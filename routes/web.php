<?php

use App\Http\Controllers\ProfileController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// ─── Public ───────────────────────────────────────────────────────────────────
Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin'    => Route::has('login'),
        'canRegister' => Route::has('register'),
    ]);
});

// ─── Dashboard (authenticated + verified) ─────────────────────────────────────
Route::get('/dashboard', [\App\Http\Controllers\DashboardController::class, 'index'])
    ->middleware(['auth', 'verified'])->name('dashboard');

// ─── Authenticated ────────────────────────────────────────────────────────────
Route::middleware('auth')->group(function () {

    // Profile
    Route::get('/profile',    [ProfileController::class, 'edit'   ])->name('profile.edit');
    Route::patch('/profile',  [ProfileController::class, 'update' ])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    // ID Verification
    Route::get('/verify-id',  [\App\Http\Controllers\VerificationController::class, 'show'  ])->name('verify-id');
    Route::post('/verify-id', [\App\Http\Controllers\VerificationController::class, 'upload'])->name('verify-id.upload');

    // ── Trips ────────────────────────────────────────────────────────────────
    Route::resource('trips', \App\Http\Controllers\TripController::class);
    Route::get('trips/{trip}/board', [\App\Http\Controllers\BookingController::class, 'board'])->name('trips.board');
    Route::get('my-trips', [\App\Http\Controllers\TripController::class, 'myTrips'])->name('my-trips');

    // ── Bookings ─────────────────────────────────────────────────────────────
    Route::post('trips/{trip}/book',           [\App\Http\Controllers\BookingController::class, 'store'         ])->name('bookings.store');
    Route::post('bookings/{booking}/confirm',  [\App\Http\Controllers\BookingController::class, 'confirm'       ])->name('bookings.confirm');
    Route::post('bookings/{booking}/cancel',   [\App\Http\Controllers\BookingController::class, 'cancel'        ])->name('bookings.cancel');
    Route::get('/my-bookings',                 [\App\Http\Controllers\BookingController::class, 'myBookings'    ])->name('my-bookings');
    Route::get('/bookings/{booking}/payment',  [\App\Http\Controllers\BookingController::class, 'payment'       ])->name('bookings.payment');
    Route::post('/bookings/{booking}/payment', [\App\Http\Controllers\BookingController::class, 'processPayment'])->name('bookings.processPayment');

    // ── Wallet ───────────────────────────────────────────────────────────────
    Route::get('/wallet', [\App\Http\Controllers\WalletController::class, 'index'])->name('wallet.index');

    // ── Ratings ──────────────────────────────────────────────────────────────
    Route::post('bookings/{booking}/rate', [\App\Http\Controllers\BookingController::class, 'rate'])->name('bookings.rate');

    // ── Chat ─────────────────────────────────────────────────────────────────
    Route::post('trips/{trip}/messages', [\App\Http\Controllers\MessageController::class, 'store'])->name('messages.store');
    Route::get('trips/{trip}/messages',  [\App\Http\Controllers\MessageController::class, 'poll' ])->name('messages.poll');

    // ── Chat/Messages Index ──────────────────────────────────────────────────
    Route::get('/chats', [\App\Http\Controllers\ChatController::class, 'index'])->name('chats.index');
    Route::post('/chats/{trip}/mark-read', [\App\Http\Controllers\ChatController::class, 'markRead'])->name('chats.mark-read');

    // ── Notifications ─────────────────────────────────────────────────────────
    Route::get( 'notifications',                         [\App\Http\Controllers\NotificationController::class, 'index'   ])->name('notifications.index');
    Route::post('notifications/{notification}/mark-read', [\App\Http\Controllers\NotificationController::class, 'markRead'])->name('notifications.mark-read');
    Route::post('notifications/mark-all-read',            [\App\Http\Controllers\NotificationController::class, 'markAllRead'])->name('notifications.mark-all-read');

    // ── Vehicles ─────────────────────────────────────────────────────────────
    Route::resource('vehicles', \App\Http\Controllers\VehicleController::class);

    // ── Admin ─────────────────────────────────────────────────────────────────
    Route::prefix('admin')->name('admin.')->middleware('role:admin')->group(function () {
        Route::get('/',               [\App\Http\Controllers\AdminController::class, 'index'     ])->name('index');
        Route::get('/users',          [\App\Http\Controllers\AdminController::class, 'users'     ])->name('users');
        Route::post('/users/{user}/verify', [\App\Http\Controllers\AdminController::class, 'verifyUser'])->name('users.verify');
        Route::get('/trips',          [\App\Http\Controllers\AdminController::class, 'trips'     ])->name('trips');
        Route::get('/wallets',        [\App\Http\Controllers\AdminController::class, 'wallets'   ])->name('wallets');
        Route::post('/wallets/{user}/deposit', [\App\Http\Controllers\AdminController::class, 'walletDeposit'])->name('wallets.deposit');
    });

    // ── Tracker ───────────────────────────────────────────────────────────────
    Route::prefix('tracker')->name('tracker.')->middleware('role:tracker|admin')->group(function () {
        Route::get('/', [\App\Http\Controllers\TrackerController::class, 'index'])->name('index');
        Route::get('/search-user', [\App\Http\Controllers\TrackerController::class, 'searchUser'])->name('search-user');
        Route::post('/users/{user}/recharge', [\App\Http\Controllers\TrackerController::class, 'recharge'])->name('recharge');
    });
});

require __DIR__.'/auth.php';
