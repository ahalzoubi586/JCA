import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Create() {
    const { data, setData, post, processing, errors } = useForm({
        make: '',
        model_name: '',
        year: new Date().getFullYear(),
        color: '',
        plate_number: '',
        seats_count: 4,
        image: null,
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('vehicles.store'));
    };

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">إضافة مركبة</h2>}>
            <Head title="إضافة مركبة" />
            
            <div className="max-w-2xl mx-auto px-4 py-10">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow border dark:border-gray-700">
                    <form onSubmit={submit} className="space-y-4" encType="multipart/form-data">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">الشركة المصنعة</label>
                                <input type="text" value={data.make} onChange={e => setData('make', e.target.value)} placeholder="مثال: Toyota" className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white" required />
                                {errors.make && <p className="text-red-500 text-xs mt-1">{errors.make}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">الموديل</label>
                                <input type="text" value={data.model_name} onChange={e => setData('model_name', e.target.value)} placeholder="مثال: Prius" className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white" required />
                                {errors.model_name && <p className="text-red-500 text-xs mt-1">{errors.model_name}</p>}
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">سنة الصنع</label>
                                <input type="number" value={data.year} onChange={e => setData('year', e.target.value)} min="1990" max="2026" className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white" required />
                                {errors.year && <p className="text-red-500 text-xs mt-1">{errors.year}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">اللون</label>
                                <input type="text" value={data.color} onChange={e => setData('color', e.target.value)} placeholder="أبيض" className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white" required />
                                {errors.color && <p className="text-red-500 text-xs mt-1">{errors.color}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">عدد المقاعد</label>
                                <input type="number" value={data.seats_count} onChange={e => setData('seats_count', e.target.value)} min="2" max="8" className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white" required />
                                {errors.seats_count && <p className="text-red-500 text-xs mt-1">{errors.seats_count}</p>}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">رقم اللوحة</label>
                            <input type="text" value={data.plate_number} onChange={e => setData('plate_number', e.target.value)} dir="ltr" placeholder="10-12345" className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white font-mono" required />
                            {errors.plate_number && <p className="text-red-500 text-xs mt-1">{errors.plate_number}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">صورة السيارة (اختياري)</label>
                            <input type="file" onChange={e => setData('image', e.target.files[0])} className="block w-full text-sm text-gray-500 dark:text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-violet-50 file:text-violet-700 hover:file:bg-violet-100 dark:file:bg-violet-900/40 dark:file:text-violet-300" accept="image/*" />
                        </div>

                        <div className="pt-4 flex gap-3">
                            <button type="submit" disabled={processing} className="flex-1 bg-violet-600 text-white font-bold py-2 px-4 rounded hover:bg-violet-700">إضافة</button>
                            <Link href={route('vehicles.index')} className="bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300 font-bold py-2 px-6 rounded hover:bg-gray-200 dark:hover:bg-gray-600">إلغاء</Link>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
