import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm, router } from '@inertiajs/react';
import DragDropZone from '@/Components/UI/DragDropZone';

export default function Edit({ vehicle }) {
    const { data, setData, processing, errors } = useForm({
        color: vehicle.color || '',
        seats_count: vehicle.seats_count || 4,
        is_active: Boolean(vehicle.is_active),
        image: null,
    });

    const submit = (e) => {
        e.preventDefault();
        
        // We use router.post with _method='put' because of PHP/Laravel's restriction on multi-part/form-data with PUT
        const formData = new FormData();
        formData.append('_method', 'put');
        formData.append('color', data.color);
        formData.append('seats_count', data.seats_count);
        formData.append('is_active', data.is_active ? 1 : 0);
        if (data.image) formData.append('image', data.image);

        router.post(route('vehicles.update', vehicle.id), formData);
    };

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-black leading-tight text-gray-800 dark:text-gray-200">⚙️ تعديل بيانات المركبة</h2>}>
            <Head title="تعديل المركبة" />
            
            <div className="max-w-3xl mx-auto px-4 py-12">
                <div className="bg-white dark:bg-gray-800 rounded-[2.5rem] shadow-sm border dark:border-gray-700/50 overflow-hidden">
                    <div className="p-8 md:p-12">
                        <div className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                                <h3 className="text-2xl font-black text-gray-900 dark:text-white">تعديل {vehicle.make} {vehicle.model_name || vehicle.model}</h3>
                                <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">تحديث بيانات المركبة: <span className="font-mono bg-gray-100 dark:bg-gray-900 px-2 py-0.5 rounded text-xs">{vehicle.plate_number}</span></p>
                            </div>
                            <div className={`px-4 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest ${data.is_active ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-rose-50 text-rose-600 border border-rose-100'}`}>
                                {data.is_active ? 'نشط الآن ✓' : 'غير نشط ⚠️'}
                            </div>
                        </div>

                        <form onSubmit={submit} className="space-y-8" encType="multipart/form-data">
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="block text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest px-1">اللون</label>
                                    <input 
                                        type="text" value={data.color} onChange={e => setData('color', e.target.value)} 
                                        className="w-full bg-gray-50 dark:bg-gray-900/50 border-gray-100 dark:border-gray-700 rounded-2xl py-3.5 focus:ring-violet-500 font-bold dark:text-white transition-all" 
                                        required 
                                    />
                                    {errors.color && <p className="text-rose-500 text-[10px] font-bold mt-1 px-1">⚠️ {errors.color}</p>}
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest px-1">عدد المقاعد</label>
                                    <input 
                                        type="number" value={data.seats_count} onChange={e => setData('seats_count', e.target.value)} 
                                        min="2" max="8" 
                                        className="w-full bg-gray-50 dark:bg-gray-900/50 border-gray-100 dark:border-gray-700 rounded-2xl py-3.5 focus:ring-violet-500 font-bold dark:text-white transition-all" 
                                        required 
                                    />
                                    {errors.seats_count && <p className="text-rose-500 text-[10px] font-bold mt-1 px-1">⚠️ {errors.seats_count}</p>}
                                </div>
                            </div>

                            <div className="space-y-3">
                                <label className="block text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest px-1 mb-2">تحديث صورة المركبة</label>
                                <DragDropZone 
                                    onFileSelect={(file) => setData('image', file)}
                                    label="اضغط هنا لتغيير صورة المركبة"
                                    preview={vehicle.image ? `/storage/${vehicle.image}` : null}
                                    error={errors.image}
                                />
                                <p className="text-[10px] text-gray-400 text-center italic">اتركها كما هي إذا لم ترغب في تغيير الصورة الحالية.</p>
                            </div>

                            <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-900/50 rounded-2xl border dark:border-gray-700/50">
                                <input 
                                    type="checkbox" id="is_active" checked={data.is_active} onChange={e => setData('is_active', e.target.checked)} 
                                    className="h-6 w-6 rounded-lg border-gray-300 text-violet-600 focus:ring-violet-500 dark:border-gray-600 dark:bg-gray-800" 
                                />
                                <label htmlFor="is_active" className="text-sm font-black text-gray-700 dark:text-gray-300 cursor-pointer">المركبة مفعلة وتظهر للركاب عند البحث</label>
                            </div>

                            <div className="pt-8 flex flex-col md:flex-row gap-4">
                                <button 
                                    type="submit" 
                                    disabled={processing} 
                                    className="flex-1 bg-violet-600 hover:bg-violet-700 text-white font-black py-4 px-6 rounded-2xl shadow-xl shadow-violet-500/20 transition-all transform hover:-translate-y-1 active:scale-95 disabled:opacity-50"
                                >
                                    {processing ? 'جاري التحديث...' : 'حفظ التعديلات بنجاح ✅'}
                                </button>
                                <Link 
                                    href={route('vehicles.index')} 
                                    className="px-10 py-4 bg-gray-50 dark:bg-gray-900/50 text-gray-500 font-black rounded-2xl border border-gray-100 dark:border-gray-700 transition-all text-center"
                                >
                                    إلغاء
                                </Link>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
