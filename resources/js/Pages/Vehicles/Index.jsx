import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Index({ vehicles }) {
    const { delete: destroy } = useForm();

    const deleteVehicle = (id) => {
        if (confirm('هل أنت متأكد من حذف هذه السيارة؟')) {
            destroy(route('vehicles.destroy', id));
        }
    };

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">مركباتي</h2>}>
            <Head title="مركباتي" />
            
            <div className="max-w-5xl mx-auto px-4 py-10">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold border-gray-900 border-gray-100 dark:text-white">سياراتي المسجلة</h3>
                    <Link href={route('vehicles.create')} className="btn-primary bg-violet-600 hover:bg-violet-700 text-white px-4 py-2 rounded shadow">
                        إضافة سيارة جديدة +
                    </Link>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                    {vehicles.length > 0 ? vehicles.map(vehicle => (
                        <div key={vehicle.id} className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow border dark:border-gray-700 flex gap-4">
                            <div className="w-24 h-24 flex-shrink-0 bg-gray-100 dark:bg-gray-700 rounded-xl overflow-hidden border dark:border-gray-600 flex items-center justify-center text-4xl">
                                {vehicle.image ? (
                                    <img src={`/storage/${vehicle.image}`} className="w-full h-full object-cover" alt="Car" />
                                ) : '🚗'}
                            </div>
                            <div className="flex-1">
                                <h4 className="font-bold text-lg dark:text-white">{vehicle.make} {vehicle.model_name || vehicle.model}</h4>
                                <div className="text-sm text-gray-500 mt-1 border-gray-300 grid grid-cols-2 gap-2">
                                    <p>السنة: <span className="font-semibold text-gray-800 dark:text-gray-300">{vehicle.year}</span></p>
                                    <p>اللون: <span className="font-semibold text-gray-800 dark:text-gray-300">{vehicle.color}</span></p>
                                    <p>المقاعد: <span className="font-semibold text-gray-800 dark:text-gray-300">{vehicle.seats_count}</span></p>
                                    <p>رقم اللوحة: <span className="font-semibold text-gray-800 dark:text-gray-300 bg-gray-100 dark:bg-gray-900 px-1 rounded border dark:border-gray-600">{vehicle.plate_number}</span></p>
                                </div>
                                <div className="mt-4 flex gap-2">
                                    <Link href={route('vehicles.edit', vehicle.id)} className="text-sm px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded hover:bg-gray-200 dark:hover:bg-gray-600 dark:text-white transition">تعديل</Link>
                                    <button onClick={() => deleteVehicle(vehicle.id)} className="text-sm px-3 py-1 bg-red-100 text-red-600 dark:bg-red-900/30 rounded hover:bg-red-200 dark:hover:bg-red-900/50 transition">حذف</button>
                                </div>
                            </div>
                        </div>
                    )) : (
                        <div className="col-span-2 text-center py-10 bg-white dark:bg-gray-800 rounded-xl shadow border dark:border-gray-700">
                            <span className="text-4xl">🚘</span>
                            <p className="mt-4 text-gray-500 dark:text-gray-400">لم تقم بإضافة أي سيارة بعد.</p>
                            <Link href={route('vehicles.create')} className="mt-4 inline-block text-violet-600 dark:text-violet-400 font-bold hover:underline">أضف سيارتك الأولى</Link>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
