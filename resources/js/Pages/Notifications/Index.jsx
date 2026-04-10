import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import Card from '@/Components/UI/Card';
import Badge from '@/Components/UI/Badge';

export default function Index({ notifications }) {
    const markAll = () => {
        router.post(route('notifications.mark-all-read'));
    };

    const typeConfig = {
        new_booking: { emoji: '🎫', label: 'حجز جديد', color: 'violet' },
        booking_confirmed: { emoji: '✅', label: 'تأكيد حجز', color: 'emerald' },
        booking_cancelled: { emoji: '❌', label: 'إلغاء حجز', color: 'rose' },
    };

    return (
        <AuthenticatedLayout header={
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">التنبيهات</h2>
                {notifications.data.some(n => !n.read_at) && (
                    <button onClick={markAll} className="text-sm text-violet-600 font-bold hover:underline">
                        تحديد الكل كمقروء ✓
                    </button>
                )}
            </div>
        }>
            <Head title="التنبيهات" />

            <div className="max-w-3xl mx-auto px-4 py-10">
                <Card className="overflow-hidden divide-y dark:divide-gray-700">
                    {notifications.data.length > 0 ? (
                        notifications.data.map(notification => {
                            const config = typeConfig[notification.type] || { emoji: '🔔', label: 'تنبيه', color: 'gray' };
                            const data = typeof notification.data === 'string' ? JSON.parse(notification.data) : notification.data;

                            return (
                                <div
                                    key={notification.id}
                                    className={`flex items-start gap-4 px-6 py-4 transition-colors ${!notification.read_at ? 'bg-violet-50/50 dark:bg-violet-900/10' : 'hover:bg-gray-50 dark:hover:bg-gray-800/30'}`}
                                >
                                    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-xl flex-shrink-0 ${!notification.read_at ? 'bg-violet-100 dark:bg-violet-900/30' : 'bg-gray-100 dark:bg-gray-800'}`}>
                                        {config.emoji}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-2">
                                            <div>
                                                <p className={`text-sm ${!notification.read_at ? 'font-bold text-gray-900 dark:text-white' : 'text-gray-700 dark:text-gray-300'}`}>
                                                    {notification.type === 'new_booking' && (
                                                        <>طلب حجز جديد من <span className="text-violet-600 font-bold">{data?.passenger_name}</span> ({data?.seats} مقعد)</>
                                                    )}
                                                    {notification.type === 'booking_confirmed' && (
                                                        <>تم تأكيد حجزك بنجاح من قبل السائق <span className="text-emerald-600 font-bold">{data?.driver_name}</span></>
                                                    )}
                                                    {notification.type === 'booking_cancelled' && (
                                                        <span className="text-rose-600">تم إلغاء حجز أو رحلة تشارك فيها</span>
                                                    )}
                                                </p>
                                                <p className="text-xs text-gray-400 mt-1">
                                                    {new Date(notification.created_at).toLocaleString('ar-JO', { dateStyle: 'short', timeStyle: 'short' })}
                                                </p>
                                            </div>
                                            <div className="flex flex-col items-end gap-2 flex-shrink-0">
                                                {!notification.read_at && <Badge variant="violet" className="text-[10px]">جديد</Badge>}
                                                {data?.trip_id && (
                                                    <Link href={route('trips.show', data.trip_id)} className="text-xs text-violet-600 hover:underline font-bold">
                                                        عرض الرحلة
                                                    </Link>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <div className="text-center py-16">
                            <div className="text-5xl mb-4">📭</div>
                            <p className="text-gray-500 dark:text-gray-400 font-bold">لا يوجد تنبيهات حالياً</p>
                            <p className="text-sm text-gray-400 mt-1">ستظهر هنا إشعارات الحجوزات والتأكيدات</p>
                        </div>
                    )}
                </Card>

                {/* Pagination */}
                {notifications.last_page > 1 && (
                    <div className="mt-6 flex justify-center gap-1">
                        {notifications.links.map((link, i) => (
                            <Link key={i} href={link.url || '#'}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                                className={`px-3 py-1 text-xs rounded-lg transition ${link.active ? 'bg-violet-600 text-white' : 'bg-white text-gray-700 border hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700'} ${!link.url ? 'opacity-50 cursor-not-allowed' : ''}`}
                            />
                        ))}
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
