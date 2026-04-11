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
        <AuthenticatedLayout header={<h2 className="text-xl font-black leading-tight text-gray-800 dark:text-gray-200">💎 مركباتي</h2>}>
            <Head title="مركباتي" />
            
            <div className="max-w-6xl mx-auto px-4 py-12">
                <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-10">
                    <div>
                        <h3 className="text-2xl font-black text-gray-900 dark:text-white">أسطول سياراتك 🚗</h3>
                        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">إدارة وتحرير بيانات مركباتك المسجلة في المنصة</p>
                    </div>
                    <Link 
                        href={route('vehicles.create')} 
                        className="w-full md:w-auto bg-violet-600 hover:bg-violet-700 text-white px-8 py-3 rounded-2xl shadow-xl shadow-violet-500/20 font-black flex items-center justify-center gap-2 transition-all transform hover:-translate-y-1 active:scale-95"
                    >
                        <span>إضافة سيارة جديدة</span>
                        <span className="text-xl">+</span>
                    </Link>
                </div>

                {vehicles.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
                        {vehicles.map(vehicle => (
                            <div key={vehicle.id} className="relative group bg-white dark:bg-gray-800 rounded-[2.5rem] shadow-sm hover:shadow-2xl transition-all duration-500 border border-gray-100 dark:border-gray-700/50 p-2 overflow-hidden">
                                <div className="flex flex-col sm:flex-row gap-6 p-4">
                                    <div className="sm:w-40 sm:h-40 h-48 w-full bg-gray-50 dark:bg-gray-900 rounded-[2rem] overflow-hidden border dark:border-gray-700/50 flex-shrink-0 group-hover:rotate-1 transition-transform duration-500">
                                        {vehicle.image ? (
                                            <img src={`/storage/${vehicle.image}`} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt="Car" />
                                        ) : (
                                            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-violet-50 to-indigo-50 dark:from-violet-900/10 dark:to-indigo-900/10">
                                                <span className="text-5xl opacity-80">🚗</span>
                                            </div>
                                        )}
                                    </div>
                                    
                                    <div className="flex-1 flex flex-col pt-2">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <h4 className="font-black text-xl text-gray-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
                                                    {vehicle.make} {vehicle.model_name || vehicle.model}
                                                </h4>
                                                <p className="text-xs font-bold text-gray-400 dark:text-gray-500 mt-0.5">{vehicle.year} • {vehicle.color}</p>
                                            </div>
                                            <span className="bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 text-[10px] font-black px-2 py-1 rounded-full border border-emerald-100 dark:border-emerald-900/50">نشط ✓</span>
                                        </div>

                                        <div className="mt-4 grid grid-cols-2 gap-4">
                                            <div className="bg-gray-50 dark:bg-gray-900/50 p-3 rounded-2xl border dark:border-gray-700/50">
                                                <p className="text-[10px] text-gray-400 uppercase font-black tracking-widest">عدد المقاعد</p>
                                                <p className="text-sm font-black dark:text-white mt-0.5">{vehicle.seats_count} ركاب 👤</p>
                                            </div>
                                            <div className="bg-gray-50 dark:bg-gray-900/50 p-3 rounded-2xl border dark:border-gray-700/50">
                                                <p className="text-[10px] text-gray-400 uppercase font-black tracking-widest">رقم اللوحة</p>
                                                <p className="text-sm font-black dark:text-white mt-0.5 font-mono">{vehicle.plate_number}</p>
                                            </div>
                                        </div>

                                        <div className="mt-auto pt-6 flex gap-3">
                                            <Link 
                                                href={route('vehicles.edit', vehicle.id)} 
                                                className="flex-1 text-center py-2.5 bg-gray-50 dark:bg-gray-900/80 hover:bg-violet-50 dark:hover:bg-violet-900/20 text-gray-700 dark:text-gray-300 hover:text-violet-600 dark:hover:text-violet-400 font-black rounded-xl text-xs border border-gray-100 dark:border-gray-700 transition-all"
                                            >
                                                تعديل البيانات
                                            </Link>
                                            <button 
                                                onClick={() => deleteVehicle(vehicle.id)} 
                                                className="px-4 py-2.5 bg-rose-50 dark:bg-rose-900/10 hover:bg-rose-100 text-rose-500 font-black rounded-xl text-xs border border-rose-100 dark:border-rose-900/20 transition-all"
                                            >
                                                حذف
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="max-w-md mx-auto text-center py-20 px-6 bg-white dark:bg-gray-800 rounded-[3rem] shadow-sm border dark:border-gray-700">
                        <div className="w-24 h-24 bg-violet-50 dark:bg-violet-900/20 rounded-full flex items-center justify-center text-5xl mx-auto mb-6">
                            🚘
                        </div>
                        <h4 className="text-xl font-black text-gray-900 dark:text-white mb-2">لا توجد مركبات مسجلة</h4>
                        <p className="text-gray-500 dark:text-gray-400 text-sm mb-8">ابدأ بإضافة سيارتك الأولى لتتمكن من إنشاء رحلات جديدة على المنصة.</p>
                        <Link 
                            href={route('vehicles.create')} 
                            className="inline-block bg-violet-600 hover:bg-violet-700 text-white px-10 py-4 rounded-2xl font-black shadow-xl shadow-violet-500/20 transition-all transform hover:scale-105"
                        >
                            سجل سيارتك الآن
                        </Link>
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
