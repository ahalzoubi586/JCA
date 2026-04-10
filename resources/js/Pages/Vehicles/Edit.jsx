import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Edit({ vehicle }) {
    const { data, setData, put, processing, errors } = useForm({
        color: vehicle.color || '',
        seats_count: vehicle.seats_count || 4,
        is_active: vehicle.is_active || true,
        image: null,
    });

    const submit = (e) => {
        e.preventDefault();
        // Since we might be sending a file, Inertia recommends using router.post with _method='put'
        // But for vehicle edit we allow image upload too
        import('@inertiajs/react').then(({ router }) => {
            const formData = new FormData();
            formData.append('_method', 'put');
            formData.append('color', data.color);
            formData.append('seats_count', data.seats_count);
            formData.append('is_active', data.is_active ? 1 : 0);
            if (data.image) formData.append('image', data.image);

            router.post(route('vehicles.update', vehicle.id), formData, {
                // Ensure correct state management later
            });
        });
    };

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">تعديل المركبة</h2>}>
            <Head title="تعديل المركبة" />
            
            <div className="max-w-2xl mx-auto px-4 py-10">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow border dark:border-gray-700">
                    <h3 className="font-bold text-lg mb-4 dark:text-white">تعديل بيانات: {vehicle.make} {vehicle.model_name || vehicle.model} - {vehicle.plate_number}</h3>

                    <form onSubmit={submit} className="space-y-4" encType="multipart/form-data">
                        
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">اللون</label>
                                <input type="text" value={data.color} onChange={e => setData('color', e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white" required />
                                {errors.color && <p className="text-red-500 text-xs mt-1">{errors.color}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">عدد المقاعد</label>
                                <input type="number" value={data.seats_count} onChange={e => setData('seats_count', e.target.value)} min="2" max="8" className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white" required />
                                {errors.seats_count && <p className="text-red-500 text-xs mt-1">{errors.seats_count}</p>}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">تغيير الصورة (اختياري)</label>
                            {vehicle.image && <img src={`/storage/${vehicle.image}`} className="h-16 w-16 object-cover rounded-lg mb-2" alt="Current Image" />}
                            <input type="file" onChange={e => setData('image', e.target.files[0])} className="block w-full text-sm text-gray-500 dark:text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-violet-50 file:text-violet-700 hover:file:bg-violet-100 dark:file:bg-violet-900/40 dark:file:text-violet-300" accept="image/*" />
                        </div>

                        <div className="flex items-center">
                            <input type="checkbox" id="is_active" checked={data.is_active} onChange={e => setData('is_active', e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-violet-600 focus:ring-violet-500 dark:border-gray-600 dark:bg-gray-700" />
                            <label htmlFor="is_active" className="ml-2 block text-sm font-bold text-gray-800 dark:text-gray-200">السيارة مفعلة وجاهزة للاستخدام</label>
                        </div>

                        <div className="pt-4 flex gap-3">
                            <button type="submit" disabled={processing} className="flex-1 bg-violet-600 text-white font-bold py-2 px-4 rounded hover:bg-violet-700">حفظ التعديلات</button>
                            <Link href={route('vehicles.index')} className="bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300 font-bold py-2 px-6 rounded hover:bg-gray-200 dark:hover:bg-gray-600">إلغاء</Link>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
