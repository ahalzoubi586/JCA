<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

use Tymon\JWTAuth\Contracts\JWTSubject;
use Spatie\Permission\Traits\HasRoles;

class User extends Authenticatable implements JWTSubject
{
    use HasFactory, Notifiable, HasRoles;

    protected $fillable = [
        'name', 'email', 'password', 'phone', 'gender',
        'avatar', 'id_document', 'is_verified', 'rating_avg',
        'rating_count', 'bio', 'city', 'show_phone_number',
    ];

    protected $hidden = ['password', 'remember_token'];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'is_verified' => 'boolean',
            'rating_avg' => 'decimal:2',
            'show_phone_number' => 'boolean',
        ];
    }

    public function vehicles(): HasMany
    {
        return $this->hasMany(Vehicle::class);
    }

    public function tripsAsDriver(): HasMany
    {
        return $this->hasMany(Trip::class, 'driver_id');
    }

    public function bookings(): HasMany
    {
        return $this->hasMany(Booking::class, 'passenger_id');
    }

    public function ratingsReceived(): HasMany
    {
        return $this->hasMany(Rating::class, 'ratee_id');
    }

    public function ratingsGiven(): HasMany
    {
        return $this->hasMany(Rating::class, 'rater_id');
    }

    public function notifications(): HasMany
    {
        return $this->hasMany(TripNotification::class);
    }

    public function wallet()
    {
        return $this->hasOne(Wallet::class);
    }

    protected static function booted(): void
    {
        // Auto-create a wallet for every new user automatically
        static::created(function (User $user) {
            $user->wallet()->create(['balance' => 0]);
        });
    }

    public function getAvatarUrlAttribute(): string
    {
        return $this->avatar
            ? asset('storage/' . $this->avatar)
            : 'https://ui-avatars.com/api/?name=' . urlencode($this->name) . '&background=6366f1&color=fff&size=128';
    }

    public function isDriver(): bool
    {
        return $this->hasRole('driver') || $this->hasRole('admin');
    }

    public function isPassenger(): bool
    {
        return $this->hasRole('passenger') || $this->hasRole('admin');
    }

    public function getUnreadNotificationsCountAttribute(): int
    {
        return $this->notifications()->whereNull('read_at')->count();
    }

    public function getUnreadMessagesCountAttribute(): int
    {
        $count = 0;
        
        // 1. Unread as driver (Fresh query)
        foreach($this->tripsAsDriver()->get(['id', 'driver_last_read_at']) as $trip) {
            $query = Message::where('trip_id', $trip->id)->where('sender_id', '!=', $this->id);
            if ($trip->driver_last_read_at) {
                $query->where('created_at', '>', $trip->driver_last_read_at);
            }
            $count += $query->count();
        }

        // 2. Unread as passenger (Fresh query)
        foreach($this->bookings()->whereIn('status', ['confirmed', 'pending'])->get(['trip_id', 'last_read_at']) as $booking) {
            $query = Message::where('trip_id', $booking->trip_id)->where('sender_id', '!=', $this->id);
            if ($booking->last_read_at) {
                $query->where('created_at', '>', $booking->last_read_at);
            }
            $count += $query->count();
        }

        return $count;
    }

    public function getJWTIdentifier()
    {
        return $this->getKey();
    }

    public function getJWTCustomClaims()
    {
        return [
            'roles' => $this->getRoleNames(),
        ];
    }
}
