import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import Card from '@/Components/UI/Card';
import Badge from '@/Components/UI/Badge';
import TripCard from '@/Components/UI/TripCard';

export default function Trips({ trips, filters }) {
    const { data, setData, get } = useForm({ status: filters.status || '' });

    const search = (e) => {
        e.preventDefault();
        get(route('admin.trips'), { preserveState: true });
    };

    const statusOptions = [
        { value: '', label: 'الكل' },
        { value: 'active', label: 'نشطة' },
        { value: 'full', label: 'مكتملة' },
        { value: 'cancelled', label: 'ملغاة' },
        { value: 'completed', label: 'منتهية' },
    ];

    return (
        <AuthenticatedLayout header={
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-800 dark:text-gray-200">إدارة الرحلات</h2>
                <Link href={route('admin.index')} className="text-violet-600 text-sm hover:underline">← لوحة الإدارة</Link>
            </div>
        }>
            <Head title="إدارة الرحلات - Admin" />

            <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
                {/* Filter */}
                <Card className="p-4">
                    <form onSubmit={search} className="flex flex-wrap gap-3 items-end">
                        <div>
                            <label className="block text-xs font-bold text-gray-500 mb-1">الحالة</label>
                            <select value={data.status} onChange={e => setData('status', e.target.value)}
                                className="rounded-xl border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white text-sm focus:ring-violet-500">
                                {statusOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                            </select>
                        </div>
                        <button type="submit" className="bg-violet-600 text-white px-5 py-2 rounded-xl font-bold text-sm hover:bg-violet-700 transition">تصفية</button>
                    </form>
                </Card>

                {/* Trips List */}
                <div className="space-y-4">
                    {trips.data.length > 0 ? (
                        trips.data.map(trip => (
                            <TripCard
                                key={trip.id}
                                trip={trip}
                                variant="driver"
                                actionLabel="عرض التفاصيل"
                                actionUrl={route('trips.show', trip.id)}
                                className="bg-white"
                            />
                        ))
                    ) : (
                        <div className="text-center py-20 text-gray-400">
                            <div className="text-5xl mb-4">🗺️</div>
                            <p>لا توجد رحلات تطابق الفلتر المحدد.</p>
                        </div>
                    )}
                </div>

                {/* Pagination */}
                {trips.meta && trips.meta.last_page > 1 && (
                    <div className="flex justify-center gap-1">
                        {trips.meta.links.map((link, i) => (
                            <Link key={i} href={link.url || '#'}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                                className={`px-3 py-1.5 text-xs rounded-lg border transition ${link.active ? 'bg-violet-600 text-white border-violet-600' : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 dark:border-gray-700'} ${!link.url ? 'opacity-40 cursor-not-allowed' : ''}`} />
                        ))}
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
