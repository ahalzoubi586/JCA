<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TripWaypoint extends Model
{
    protected $fillable = ['trip_id', 'name', 'description', 'lat', 'lng', 'order'];

    protected $casts = [
        'lat' => 'decimal:7',
        'lng' => 'decimal:7',
        'order' => 'integer',
    ];

    public function trip(): BelongsTo
    {
        return $this->belongsTo(Trip::class);
    }
}
