import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import MapInput from '@/Components/UI/MapInput';

export default function Create({ vehicles }) {
    const { data, setData, post, processing, errors } = useForm({
        vehicle_id: vehicles.length > 0 ? vehicles[0].id : '',
        from_name: '',
        from_lat: 31.9539,
        from_lng: 35.9106,
        to_name: '',
        to_lat: 31.9539,
        to_lng: 35.9106,
        departure_time: '',
        available_seats: 4,
        price_per_seat: 1.5,
        is_women_only: false,
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('trips.store'));
    };

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">إضافة رحلة جديدة</h2>}>
            <Head title="إضافة رحلة جديدة" />
            
            <div className="max-w-5xl mx-auto px-4 py-10 grid lg:grid-cols-2 gap-8">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow border dark:border-gray-700">
                    <form onSubmit={submit} className="space-y-6">
                        
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">من أين؟</label>
                                <input type="text" value={data.from_name} onChange={e => setData('from_name', e.target.value)} required className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-violet-500" placeholder="مثال: الدوار السابع، عمان" />
                                <MapInput lat={data.from_lat} lng={data.from_lng} onSelect={(lat, lng) => { setData('from_lat', lat); setData('from_lng', lng); }} className="mt-2" />
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">إلى أين؟</label>
                                <input type="text" value={data.to_name} onChange={e => setData('to_name', e.target.value)} required className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-violet-500" placeholder="مثال: الجامعة الهاشمية، الزرقاء" />
                                <MapInput lat={data.to_lat} lng={data.to_lng} onSelect={(lat, lng) => { setData('to_lat', lat); setData('to_lng', lng); }} className="mt-2" />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t dark:border-gray-700">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">وقت وتاريخ الانطلاق</label>
                                <input type="datetime-local" value={data.departure_time} onChange={e => setData('departure_time', e.target.value)} required className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-violet-500" />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">المركبة</label>
                                <select value={data.vehicle_id} onChange={e => setData('vehicle_id', e.target.value)} required className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-violet-500">
                                    <option value="">اختر المركبة</option>
                                    {vehicles.map(v => (
                                        <option key={v.id} value={v.id}>{v.make} {v.model} - {v.plate_number}</option>
                                    ))}
                                </select>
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

                        <div className="flex items-center">
                            <input type="checkbox" id="is_women_only" checked={data.is_women_only} onChange={e => setData('is_women_only', e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-pink-600 focus:ring-pink-500 dark:border-gray-600 dark:bg-gray-700" />
                            <label htmlFor="is_women_only" className="ml-2 block text-sm font-bold text-pink-600 mr-2">هذه الرحلة للسيدات فقط 👩</label>
                        </div>

                        <div className="pt-4 flex gap-3">
                            <button type="submit" disabled={processing} className="flex-1 justify-center py-3 px-4 border border-transparent shadow-sm text-sm font-bold rounded-md text-white bg-violet-600 hover:bg-violet-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-violet-500">
                                نشر الرحلة
                            </button>
                            <Link href={route('trips.index')} className="py-3 px-6 border border-gray-300 shadow-sm text-sm font-bold rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 md:w-32 text-center">
                                إلغاء
                            </Link>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
