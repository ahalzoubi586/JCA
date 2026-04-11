<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Carbon\Carbon;

use Spatie\Translatable\HasTranslations;

class Trip extends Model
{
    use HasFactory, SoftDeletes, HasTranslations;

    public $translatable = ['from_name', 'to_name', 'notes'];

    protected $fillable = [
        'driver_id', 'vehicle_id', 'from_name', 'to_name',
        'from_governorate', 'to_governorate',
        'from_lat', 'from_lng', 'to_lat', 'to_lng',
        'departure_time', 'return_time', 'available_seats', 'booked_seats',
        'price_per_seat', 'is_women_only', 'status', 'recurrence_type',
        'recurrence_days', 'recurrence_end_date', 'notes',
    ];

    protected $appends = [
        'remaining_seats', 
        'is_full', 
        'status_label', 
        'departure_time_formatted'
    ];

    protected $casts = [
        'departure_time' => 'datetime',
        'return_time' => 'datetime',
        'recurrence_end_date' => 'date',
        'recurrence_days' => 'array',
        'is_women_only' => 'boolean',
        'price_per_seat' => 'decimal:2',
        'driver_last_read_at' => 'datetime',
    ];

    public function driver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'driver_id');
    }

    public function vehicle(): BelongsTo
    {
        return $this->belongsTo(Vehicle::class);
    }

    public function bookings(): HasMany
    {
        return $this->hasMany(Booking::class);
    }

    public function confirmedBookings(): HasMany
    {
        return $this->hasMany(Booking::class)->where('status', 'confirmed');
    }

    public function waypoints(): HasMany
    {
        return $this->hasMany(TripWaypoint::class)->orderBy('order');
    }

    public function messages(): HasMany
    {
        return $this->hasMany(Message::class)->orderBy('created_at');
    }

    public function latestMessage()
    {
        return $this->hasOne(Message::class)->latestOfMany();
    }

    public function getRemainingSeatsAttribute(): int
    {
        return $this->available_seats - $this->booked_seats;
    }

    public function getIsFullAttribute(): bool
    {
        return $this->booked_seats >= $this->available_seats;
    }

    public function getStatusLabelAttribute(): string
    {
        return match($this->status) {
            'active' => 'نشطة',
            'full' => 'مكتملة',
            'cancelled' => 'ملغاة',
            'completed' => 'منتهية',
            default => $this->status,
        };
    }

    public function getDepartureTimeFormattedAttribute(): string
    {
        return $this->departure_time->format('h:i A') . ' - ' . $this->departure_time->translatedFormat('D, d M Y');
    }

    public function scopeActive($query)
    {
        return $query->where('status', 'active')->where('departure_time', '>', now());
    }

    public function scopeForGender($query, ?string $gender)
    {
        if (!$gender) return $query;
        if ($gender === 'female') return $query;
        return $query->where('is_women_only', false);
    }

    public function scopeSearchRoute($query, float $fromLat, float $fromLng, float $toLat, float $toLng, float $radiusKm = 5)
    {
        // Haversine distance filter using PostgreSQL
        return $query->whereRaw(
            "earth_distance(ll_to_earth(from_lat, from_lng), ll_to_earth(?, ?)) < ?",
            [$fromLat, $fromLng, $radiusKm * 1000]
        )->whereRaw(
            "earth_distance(ll_to_earth(to_lat, to_lng), ll_to_earth(?, ?)) < ?",
            [$toLat, $toLng, $radiusKm * 1000]
        );
    }

    public function recalculateBookedSeats(): void
    {
        $this->update([
            // Using sum('seats_count') for accuracy based on the booking model structure,
            // and checking both pending and confirmed statuses which take up seats.
            'booked_seats' => $this->bookings()->whereIn('status', ['pending', 'confirmed'])->sum('seats_count'),
        ]);
    }
}
