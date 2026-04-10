import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import Card from '@/Components/UI/Card';
import TripCard from '@/Components/UI/TripCard';

export default function MyTrips({ trips }) {
    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">رحلاتي المنشورة</h2>}>
            <Head title="رحلاتي" />
            
            <div className="max-w-7xl mx-auto px-4 py-10">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold dark:text-white">إحصائيات وحالة الرحلات</h3>
                    <Link href={route('trips.create')} className="bg-violet-600 hover:bg-violet-700 text-white px-4 py-2 rounded-lg font-bold shadow transition">
                        + نشر رحلة جديدة
                    </Link>
                </div>

                <div className="space-y-4">
                    {trips.data.length > 0 ? (
                        trips.data.map(trip => (
                            <TripCard 
                                key={trip.id}
                                trip={trip}
                                actionLabel="إدارة الرحلة"
                                actionUrl={route('trips.show', trip.id)}
                                variant="driver"
                                className="bg-white"
                            />
                        ))
                    ) : (
                        <Card className="text-center py-12">
                            <span className="text-6xl mb-4 block">🚗</span>
                            <p className="text-gray-500 dark:text-gray-400">لم تقم بنشر أي رحلة حتى الآن.</p>
                            <Link href={route('trips.create')} className="mt-4 inline-block text-violet-600 font-bold hover:underline">
                                ابدأ بنشر رحلتك الأولى الآن
                            </Link>
                        </Card>
                    )}
                </div>

                {/* Pagination */}
                {trips.meta && trips.meta.last_page > 1 && (
                    <div className="mt-8 flex justify-center gap-1">
                        {trips.meta.links.map((link, i) => (
                            <Link
                                key={i}
                                href={link.url || '#'}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                                className={`px-4 py-2 text-sm rounded-lg border transition ${
                                    link.active 
                                        ? 'bg-violet-600 text-white border-violet-600' 
                                        : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700'
                                } ${!link.url ? 'opacity-50 cursor-not-allowed' : ''}`}
                            />
                        ))}
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
