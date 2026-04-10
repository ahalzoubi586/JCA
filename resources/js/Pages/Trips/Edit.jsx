import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Edit({ trip: tripData, vehicles }) {
    const trip = tripData.data;
    
    // Format datetime-local input correctly
    const defaultDate = trip.departure_time ? new Date(trip.departure_time).toISOString().slice(0, 16) : '';

    const { data, setData, put, processing, errors } = useForm({
        vehicle_id: trip.vehicle?.id || (vehicles.length > 0 ? vehicles[0].id : ''),
        from_name: trip.from_name || '',
        from_lat: trip.from_lat,
        from_lng: trip.from_lng,
        to_name: trip.to_name || '',
        to_lat: trip.to_lat,
        to_lng: trip.to_lng,
        departure_time: defaultDate,
        available_seats: trip.available_seats || 4,
        price_per_seat: trip.price_per_seat || 1.5,
        is_women_only: Boolean(trip.is_women_only),
    });

    const submit = (e) => {
        e.preventDefault();
        put(route('trips.update', trip.id));
    };

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">تعديل الرحلة</h2>}>
            <Head title="تعديل رحلة" />
            
            <div className="max-w-3xl mx-auto px-4 py-10">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow border dark:border-gray-700">
                    <form onSubmit={submit} className="space-y-6">
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">من أين؟</label>
                                <input type="text" value={data.from_name} onChange={e => setData('from_name', e.target.value)} required className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white" placeholder="مثال: الدوار السابع، عمان" />
                                {errors.from_name && <p className="text-red-500 text-xs mt-1">{errors.from_name}</p>}
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">إلى أين؟</label>
                                <input type="text" value={data.to_name} onChange={e => setData('to_name', e.target.value)} required className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white" placeholder="مثال: الجامعة الهاشمية، الزرقاء" />
                                {errors.to_name && <p className="text-red-500 text-xs mt-1">{errors.to_name}</p>}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">وقت وتاريخ الانطلاق</label>
                                <input type="datetime-local" value={data.departure_time} onChange={e => setData('departure_time', e.target.value)} required className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white" />
                                {errors.departure_time && <p className="text-red-500 text-xs mt-1">{errors.departure_time}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">المركبة</label>
                                <select value={data.vehicle_id} onChange={e => setData('vehicle_id', e.target.value)} required className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white">
                                    <option value="">اختر المركبة</option>
                                    {vehicles.map(v => (
                                        <option key={v.id} value={v.id}>{v.make} {v.model_name} - {v.plate_number}</option>
                                    ))}
                                </select>
                                {errors.vehicle_id && <p className="text-red-500 text-xs mt-1">{errors.vehicle_id}</p>}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">عدد المقاعد المتاحة</label>
                                <input type="number" min="1" max="7" value={data.available_seats} onChange={e => setData('available_seats', e.target.value)} required className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white" />
                                {errors.available_seats && <p className="text-red-500 text-xs mt-1">{errors.available_seats}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">تكلفة المقعد (د.أ)</label>
                                <input type="number" step="0.25" min="0.5" value={data.price_per_seat} onChange={e => setData('price_per_seat', e.target.value)} required className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white" />
                                {errors.price_per_seat && <p className="text-red-500 text-xs mt-1">{errors.price_per_seat}</p>}
                            </div>
                        </div>

                        <div className="pt-4 flex gap-3">
                            <button type="submit" disabled={processing} className="flex-1 justify-center py-3 px-4 border border-transparent shadow-sm text-sm font-bold rounded-md text-white bg-violet-600 hover:bg-violet-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-violet-500">
                                حفظ التعديلات
                            </button>
                            <Link href={route('trips.show', trip.id)} className="py-3 px-6 border border-gray-300 shadow-sm text-sm font-bold rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 md:w-32 text-center">
                                إلغاء
                            </Link>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
