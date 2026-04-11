<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\Builder;

class Booking extends Model
{
    use HasFactory;

    // ─── Status constants ──────────────────────────────────────────
    const STATUS_PENDING   = 'pending';
    const STATUS_CONFIRMED = 'confirmed';
    const STATUS_CANCELLED = 'cancelled';
    const STATUS_COMPLETED = 'completed';
    const STATUS_BOARDED   = 'boarded';

    // ─── Fillable ──────────────────────────────────────────────────
    protected $fillable = [
        'trip_id', 'passenger_id', 'waypoint_id', 'seats_count',
        'total_price', 'status', 'payment_method', 'payment_reference',
        'confirmed_at', 'cancelled_at', 'cancellation_reason',
    ];

    protected $casts = [
        'total_price'  => 'decimal:2',
        'confirmed_at' => 'datetime',
        'cancelled_at' => 'datetime',
        'seats_count'  => 'integer',
        'last_read_at' => 'datetime',
    ];

    // ─── Relations ─────────────────────────────────────────────────
    public function trip(): BelongsTo
    {
        return $this->belongsTo(Trip::class);
    }

    public function passenger(): BelongsTo
    {
        return $this->belongsTo(User::class, 'passenger_id');
    }

    public function waypoint(): BelongsTo
    {
        return $this->belongsTo(TripWaypoint::class, 'waypoint_id');
    }

    public function driverRating(): HasOne
    {
        return $this->hasOne(Rating::class)->where('type', 'passenger_to_driver');
    }

    public function passengerRating(): HasOne
    {
        return $this->hasOne(Rating::class)->where('type', 'driver_to_passenger');
    }

    // ─── Scopes ────────────────────────────────────────────────────
    public function scopePending(Builder $query): Builder
    {
        return $query->where('status', self::STATUS_PENDING);
    }

    public function scopeConfirmed(Builder $query): Builder
    {
        return $query->where('status', self::STATUS_CONFIRMED);
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->whereIn('status', [self::STATUS_PENDING, self::STATUS_CONFIRMED]);
    }

    // ─── Static helpers ────────────────────────────────────────────
    public static function alreadyBookedBy(int $passengerId, int $tripId): bool
    {
        return static::where('trip_id', $tripId)
            ->where('passenger_id', $passengerId)
            ->whereIn('status', [self::STATUS_PENDING, self::STATUS_CONFIRMED])
            ->exists();
    }

    // ─── Accessors ─────────────────────────────────────────────────
    public function getStatusLabelAttribute(): string
    {
        return match($this->status) {
            self::STATUS_PENDING   => 'في الانتظار',
            self::STATUS_CONFIRMED => 'مؤكد ✅',
            self::STATUS_CANCELLED => 'ملغي ❌',
            self::STATUS_COMPLETED => 'مكتمل 🏁',
            default => $this->status,
        };
    }

    public function getPaymentMethodLabelAttribute(): string
    {
        return match($this->payment_method) {
            'cash'     => 'كاش 💵',
            'cliq'     => 'CliQ 🏦',
            'zaincash' => 'زين كاش 📱',
            default    => $this->payment_method,
        };
    }
}
