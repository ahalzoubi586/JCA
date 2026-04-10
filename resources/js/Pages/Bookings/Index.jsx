import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import Card from '@/Components/UI/Card';
import Badge from '@/Components/UI/Badge';
import { useState } from 'react';

export default function Index({ bookings }) {
    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">حجوزاتي</h2>}>
            <Head title="حجوزاتي" />

            <div className="max-w-5xl mx-auto px-4 py-10 space-y-4">
                {bookings.data.length > 0 ? (
                    bookings.data.map(booking => (
                        <BookingCard key={booking.id} booking={booking} />
                    ))
                ) : (
                    <Card className="text-center py-16">
                        <div className="text-5xl mb-4">🎫</div>
                        <p className="text-gray-500 dark:text-gray-400 font-bold mb-4">ليس لديك أي حجوزات حتى الآن</p>
                        <Link href={route('trips.index')} className="bg-violet-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-violet-700 transition">
                            تصفح الرحلات المتاحة
                        </Link>
                    </Card>
                )}

                {/* Pagination */}
                {bookings.meta && bookings.meta.last_page > 1 && (
                    <div className="flex justify-center gap-1 pt-4">
                        {bookings.meta.links.map((link, k) => (
                            <Link key={k} href={link.url || '#'}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                                className={`px-3 py-1.5 border rounded-lg text-xs transition ${link.active ? 'bg-violet-600 text-white border-violet-600' : 'bg-white text-gray-700 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700'} ${!link.url && 'opacity-50 cursor-not-allowed'}`}
                            />
                        ))}
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}

function BookingCard({ booking }) {
    const [showRating, setShowRating] = useState(false);
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');

    const statusConfig = {
        confirmed: { label: 'مؤكد ✓', variant: 'emerald' },
        pending:   { label: 'قيد الانتظار', variant: 'amber' },
        cancelled: { label: 'ملغى', variant: 'rose' },
        completed: { label: 'مكتملة', variant: 'gray' },
    };
    const cfg = statusConfig[booking.status] || { label: booking.status, variant: 'gray' };
    const trip = booking.trip;
    const canRate = booking.status === 'completed' && !booking.driver_rating;
    const canCancel = ['pending', 'confirmed'].includes(booking.status);

    const submitRating = (e) => {
        e.preventDefault();
        router.post(route('bookings.rate', booking.id), { rating, comment }, {
            onSuccess: () => setShowRating(false),
        });
    };

    const cancel = () => {
        if (confirm('هل أنت متأكد من إلغاء الحجز؟')) {
            router.post(route('bookings.cancel', booking.id));
        }
    };

    return (
        <Card className={`overflow-hidden ${booking.status === 'confirmed' ? 'border-emerald-200 dark:border-emerald-900/50' : ''}`}>
            <div className="p-6 flex flex-col md:flex-row gap-4">
                {/* Driver info */}
                <div className="flex items-center gap-3 md:w-48 flex-shrink-0">
                    <img
                        src={trip?.driver?.avatar_url || 'https://ui-avatars.com/api/?name=D&background=6366f1&color=fff'}
                        className="w-12 h-12 rounded-2xl object-cover border border-gray-200 dark:border-gray-700"
                        alt="Driver"
                    />
                    <div>
                        <p className="font-bold text-sm text-gray-900 dark:text-white">{trip?.driver?.name}</p>
                        <p className="text-xs text-amber-500">★ {trip?.driver?.rating_avg || '—'}</p>
                    </div>
                </div>

                {/* Trip info */}
                <div className="flex-1">
                    <p className="font-bold text-gray-900 dark:text-white mb-1">
                        {trip?.from_name} <span className="text-gray-400 text-sm font-normal">←</span> {trip?.to_name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                        {trip?.departure_time_formatted || (trip?.departure_time ? new Date(trip.departure_time).toLocaleString('ar-JO') : '—')}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        {booking.seats_count} مقعد • {booking.total_price} د.أ • {booking.payment_method}
                    </p>
                </div>

                {/* Status & Actions */}
                <div className="flex flex-col items-end gap-3">
                    <Badge variant={cfg.variant}>{cfg.label}</Badge>
                    <div className="flex gap-2 flex-wrap justify-end">
                        <Link href={route('trips.show', booking.trip_id)} className="text-xs text-violet-600 dark:text-violet-400 font-bold hover:underline">
                            عرض الرحلة
                        </Link>
                        {canCancel && (
                            <button onClick={cancel} className="text-xs text-rose-600 font-bold hover:underline">إلغاء الحجز</button>
                        )}
                        {canRate && (
                            <button onClick={() => setShowRating(!showRating)} className="text-xs text-amber-600 font-bold hover:underline">
                                ⭐ قيّم السائق
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Rating Form */}
            {showRating && (
                <div className="border-t dark:border-gray-700 p-6 bg-amber-50 dark:bg-amber-900/10">
                    <form onSubmit={submitRating} className="space-y-4">
                        <h4 className="font-bold text-gray-800 dark:text-gray-200">قيّم تجربتك مع السائق</h4>
                        <div className="flex gap-2">
                            {[1, 2, 3, 4, 5].map(star => (
                                <button key={star} type="button" onClick={() => setRating(star)}
                                    className={`text-3xl transition-transform hover:scale-125 ${star <= rating ? 'text-amber-400' : 'text-gray-300'}`}>
                                    ★
                                </button>
                            ))}
                        </div>
                        <textarea
                            value={comment}
                            onChange={e => setComment(e.target.value)}
                            placeholder="اكتب تعليقاً (اختياري)..."
                            rows={2}
                            className="w-full rounded-xl border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white text-sm focus:ring-amber-500"
                        />
                        <div className="flex gap-2">
                            <button type="submit" className="bg-amber-500 text-white px-5 py-2 rounded-xl font-bold text-sm hover:bg-amber-600 transition">إرسال التقييم</button>
                            <button type="button" onClick={() => setShowRating(false)} className="px-5 py-2 rounded-xl border text-sm font-bold dark:border-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition">إلغاء</button>
                        </div>
                    </form>
                </div>
            )}
        </Card>
    );
}
