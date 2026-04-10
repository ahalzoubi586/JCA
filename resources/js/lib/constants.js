// ─── Trip status ──────────────────────────────────────────────────
export const TRIP_STATUS = {
    ACTIVE:    'active',
    FULL:      'full',
    CANCELLED: 'cancelled',
    COMPLETED: 'completed',
};

export const TRIP_STATUS_LABEL = {
    active:    { label: 'نشطة',   color: 'emerald' },
    full:      { label: 'مكتملة', color: 'amber'   },
    cancelled: { label: 'ملغاة',  color: 'rose'    },
    completed: { label: 'منتهية', color: 'blue'    },
};

// ─── Booking status ───────────────────────────────────────────────
export const BOOKING_STATUS = {
    PENDING:   'pending',
    CONFIRMED: 'confirmed',
    CANCELLED: 'cancelled',
    COMPLETED: 'completed',
};

export const BOOKING_STATUS_LABEL = {
    pending:   { label: 'في الانتظار', color: 'amber'   },
    confirmed: { label: 'مؤكد ✅',     color: 'emerald' },
    cancelled: { label: 'ملغي ❌',     color: 'rose'    },
    completed: { label: 'مكتمل 🏁',    color: 'blue'    },
};

// ─── Payment methods ──────────────────────────────────────────────
export const PAYMENT_METHODS = [
    { value: 'cash',     label: '💵 كاش' },
    { value: 'cliq',     label: '🏦 CliQ' },
    { value: 'zaincash', label: '📱 زين كاش' },
];

// ─── Genders ──────────────────────────────────────────────────────
export const GENDERS = [
    { value: 'male',   label: 'ذكر' },
    { value: 'female', label: 'أنثى' },
];

// ─── User roles ───────────────────────────────────────────────────
export const USER_ROLES = [
    { value: 'passenger', label: 'راكب' },
    { value: 'driver',    label: 'سائق' },
    { value: 'both',      label: 'سائق وراكب' },
];

// ─── Recurrence types ─────────────────────────────────────────────
export const RECURRENCE_TYPES = [
    { value: 'none',   label: 'رحلة واحدة' },
    { value: 'daily',  label: 'يومياً' },
    { value: 'weekly', label: 'أسبوعياً' },
];

export const DAYS_OF_WEEK = [
    { value: 0, label: 'الأحد'    },
    { value: 1, label: 'الاثنين'  },
    { value: 2, label: 'الثلاثاء' },
    { value: 3, label: 'الأربعاء' },
    { value: 4, label: 'الخميس'   },
    { value: 5, label: 'الجمعة'   },
    { value: 6, label: 'السبت'    },
];

// ─── Notification types ───────────────────────────────────────────
export const NOTIFICATION_TYPE_CONFIG = {
    new_booking:        { emoji: '🎫', color: 'violet' },
    booking_confirmed:  { emoji: '✅', color: 'emerald' },
    booking_cancelled:  { emoji: '❌', color: 'rose'   },
    driver_nearby:      { emoji: '📍', color: 'blue'   },
    trip_starting:      { emoji: '🚗', color: 'amber'  },
    new_message:        { emoji: '💬', color: 'indigo' },
    rating_received:    { emoji: '⭐', color: 'amber'  },
};
