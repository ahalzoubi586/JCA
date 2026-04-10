import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import Card from '@/Components/UI/Card';
import Badge from '@/Components/UI/Badge';
import TripCard from '@/Components/UI/TripCard';

export default function Dashboard({ upcomingTripsAsDriver, upcomingBookings, stats, notifications }) {
    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-bold leading-tight text-gray-800 dark:text-gray-200 tracking-tight">لوحة التحكم</h2>}
        >
            <Head title="لوحة التحكم" />

            <div className="py-10 bg-gray-50/50 dark:bg-gray-950/20 min-h-screen">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
                    
                    {/* Welcome & Stats Row */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <Card className="md:col-span-2 bg-gradient-to-br from-violet-600 to-indigo-700 text-white border-none shadow-violet-200">
                            <div className="flex justify-between items-center h-full">
                                <div>
                                    <h3 className="text-2xl font-black mb-1">أهلاً بك مجدداً! 👋</h3>
                                    <p className="opacity-80 text-sm">لديك {upcomingBookings.data.length} حجوزات قادمة هذا الأسبوع.</p>
                                    <div className="mt-6">
                                        <Link href={route('trips.index')} className="bg-white text-violet-600 px-4 py-2 rounded-xl font-bold text-sm shadow-lg hover:bg-gray-50 transition">ابحث عن رحلة جديدة</Link>
                                    </div>
                                </div>
                                <div className="text-6xl opacity-20 transform -rotate-12 hidden sm:block">🚗</div>
                            </div>
                        </Card>
                        
                        <Card className="text-center flex flex-col justify-center py-6">
                            <p className="text-gray-500 dark:text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">توفيرك الإجمالي</p>
                            <p className="text-3xl font-black text-emerald-600">{stats.moneySaved} <span className="text-sm">د.أ</span></p>
                        </Card>

                        <Card className="text-center flex flex-col justify-center py-6">
                            <p className="text-gray-500 dark:text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">تقييمك الحالي</p>
                            <p className="text-3xl font-black text-amber-500">★ {stats.ratingAvg || '5.0'}</p>
                        </Card>
                    </div>

                    <div className="grid lg:grid-cols-3 gap-8">
                        {/* Main Feed */}
                        <div className="lg:col-span-2 space-y-8">
                            
                            {/* Bookings */}
                            <section>
                                <div className="flex justify-between items-end mb-4">
                                    <h4 className="text-lg font-black text-gray-900 dark:text-white">رحلاتك كراكب (حجوزاتك)</h4>
                                    <Link href={route('my-bookings')} className="text-violet-600 text-xs font-bold hover:underline">عرض الكل</Link>
                                </div>
                                <div className="space-y-4">
                                    {upcomingBookings.data.length > 0 ? (
                                        upcomingBookings.data.map(booking => (
                                            <TripCard 
                                                key={booking.id}
                                                trip={booking.trip}
                                                variant="passenger"
                                                actionLabel="تفاصيل الحجز"
                                                actionUrl={route('trips.show', booking.trip.id)}
                                                className="bg-white"
                                            />
                                        ))
                                    ) : (
                                        <div className="p-10 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-3xl text-center text-gray-400">
                                            <p>لا يوجد حجوزات قادمة</p>
                                        </div>
                                    )}
                                </div>
                            </section>

                            {/* My Driven Trips */}
                            <section>
                                <div className="flex justify-between items-end mb-4">
                                    <h4 className="text-lg font-black text-gray-900 dark:text-white">رحلات قمت بنشرها</h4>
                                    <Link href={route('my-trips')} className="text-violet-600 text-xs font-bold hover:underline">إدارة رحلاتي</Link>
                                </div>
                                <div className="space-y-4">
                                    {upcomingTripsAsDriver.data.length > 0 ? (
                                        upcomingTripsAsDriver.data.map(trip => (
                                            <TripCard 
                                                key={trip.id}
                                                trip={trip}
                                                variant="driver"
                                                actionLabel="إدارة الركاب"
                                                actionUrl={route('trips.show', trip.id)}
                                                className="bg-white"
                                            />
                                        ))
                                    ) : (
                                        <div className="p-10 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-3xl text-center text-gray-400">
                                            <p>لم تنشر أي رحلات قادمة بعد</p>
                                            <Link href={route('trips.create')} className="text-violet-600 mt-2 block font-bold transition hover:scale-105">انشر رحلتك الأولى الآن ←</Link>
                                        </div>
                                    )}
                                </div>
                            </section>
                        </div>

                        {/* Sidebar */}
                        <div className="space-y-6">
                            <Card className="p-6">
                                <h4 className="font-black text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                                    <span className="text-xl">🔔</span> التنبيهات الأخيرة
                                </h4>
                                <div className="space-y-4">
                                    {notifications.length > 0 ? (
                                        notifications.map(n => (
                                            <div key={n.id} className="pb-4 border-b last:border-0 dark:border-gray-700">
                                                <p className="text-sm text-gray-700 dark:text-gray-300">
                                                     {n.data?.passenger_name || 'مستخدم'} {n.type === 'new_booking' ? 'طلب حجزاً جديداً' : n.type === 'booking_confirmed' ? 'تم تأكيد حجزك ✅' : 'قام بتحديث الحالة'}
                                                </p>
                                                <span className="text-[10px] text-gray-400">{new Date(n.created_at).toLocaleTimeString('ar-JO')}</span>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-sm text-gray-400 italic">لا يوجد تنبيهات جديدة</p>
                                    )}
                                </div>
                                <Link href={route('notifications.index')} className="w-full mt-4 block text-center py-2 bg-gray-50 dark:bg-gray-800 text-xs font-bold rounded-xl text-gray-600 dark:text-gray-400 hover:bg-gray-100 transition">مشاهدة الكل</Link>
                            </Card>

                            <Card className="bg-emerald-50 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900 p-6">
                                <p className="text-emerald-800 dark:text-emerald-400 font-bold mb-2">💡 نصيحة التوفير</p>
                                <p className="text-xs text-emerald-700 dark:text-emerald-500 leading-relaxed">
                                    هل تعلم أن مشاركة رحلتك من الزرقاء لعمان يومياً توفر لك ما يعادل 180 ديناراً شهرياً من مصاريف الصيانة والوقود؟
                                </p>
                            </Card>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
