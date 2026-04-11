<?php

namespace App\Models;

use App\Events\NewNotificationEvent;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TripNotification extends Model
{
    protected $fillable = ['user_id', 'type', 'data', 'read_at'];

    protected $casts = [
        'data'    => 'array',
        'read_at' => 'datetime',
    ];

    /**
     * Fire WebSocket broadcast whenever a notification is created
     */
    protected static function booted(): void
    {
        static::created(function (TripNotification $notification) {
            // Broadcast real-time push to the user's private channel
            broadcast(new NewNotificationEvent($notification));
        });
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function getIsReadAttribute(): bool
    {
        return !is_null($this->read_at);
    }

    public function markAsRead(): void
    {
        if (!$this->read_at) {
            $this->update(['read_at' => now()]);
        }
    }

    public function getTitleAttribute(): string
    {
        return match($this->type) {
            'booking_confirmed' => 'تم تأكيد حجزك! ✅',
            'booking_cancelled' => 'تم إلغاء الحجز ❌',
            'new_booking'       => 'حجز جديد على رحلتك 🎫',
            'boarding_confirmed' => 'تم تأكيد ركوبك بنجاح 🚗',
            'payment_uploaded'  => 'تم رفع إثبات الدفع 💳',
            'driver_nearby'     => 'السائق قريب منك 📍',
            'trip_starting'     => 'رحلتك على وشك البدء 🚗',
            'new_message'       => 'رسالة جديدة في رحلتك 💬',
            'rating_received'   => 'حصلت على تقييم جديد ⭐',
            default             => 'إشعار 🔔',
        };
    }
}
