import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import DragDropZone from '@/Components/UI/DragDropZone';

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
        <AuthenticatedLayout header={<h2 className="text-xl font-black leading-tight text-gray-800 dark:text-gray-200">➕ إضافة مركبة جديدة</h2>}>
            <Head title="إضافة مركبة" />
            
            <div className="max-w-3xl mx-auto px-4 py-12">
                <div className="bg-white dark:bg-gray-800 rounded-[2.5rem] shadow-sm border dark:border-gray-700/50 overflow-hidden">
                    <div className="p-8 md:p-12">
                        <div className="mb-10">
                            <h3 className="text-2xl font-black text-gray-900 dark:text-white">تفاصيل المركبة 🚘</h3>
                            <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">يرجى إدخال بيانات دقيقة لسيارتك لمساعدة الركاب في التعرف عليك.</p>
                        </div>

                        <form onSubmit={submit} className="space-y-8" encType="multipart/form-data">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="block text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest px-1">الشركة المصنعة</label>
                                    <input 
                                        type="text" value={data.make} onChange={e => setData('make', e.target.value)} 
                                        placeholder="مثال: Toyota" 
                                        className="w-full bg-gray-50 dark:bg-gray-900/50 border-gray-100 dark:border-gray-700 rounded-2xl py-3.5 focus:ring-violet-500 font-bold dark:text-white transition-all" 
                                        required 
                                    />
                                    {errors.make && <p className="text-rose-500 text-[10px] font-bold mt-1 px-1">⚠️ {errors.make}</p>}
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest px-1">الموديل</label>
                                    <input 
                                        type="text" value={data.model_name} onChange={e => setData('model_name', e.target.value)} 
                                        placeholder="مثال: Prius / Camry" 
                                        className="w-full bg-gray-50 dark:bg-gray-900/50 border-gray-100 dark:border-gray-700 rounded-2xl py-3.5 focus:ring-violet-500 font-bold dark:text-white transition-all" 
                                        required 
                                    />
                                    {errors.model_name && <p className="text-rose-500 text-[10px] font-bold mt-1 px-1">⚠️ {errors.model_name}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                                <div className="space-y-2">
                                    <label className="block text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest px-1">سنة الصنع</label>
                                    <input 
                                        type="number" value={data.year} onChange={e => setData('year', e.target.value)} 
                                        min="1990" max="2026" 
                                        className="w-full bg-gray-50 dark:bg-gray-900/50 border-gray-100 dark:border-gray-700 rounded-2xl py-3.5 focus:ring-violet-500 font-bold dark:text-white transition-all" 
                                        required 
                                    />
                                    {errors.year && <p className="text-rose-500 text-[10px] font-bold mt-1 px-1">⚠️ {errors.year}</p>}
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest px-1">اللون</label>
                                    <input 
                                        type="text" value={data.color} onChange={e => setData('color', e.target.value)} 
                                        placeholder="فضي / أبيض" 
                                        className="w-full bg-gray-50 dark:bg-gray-900/50 border-gray-100 dark:border-gray-700 rounded-2xl py-3.5 focus:ring-violet-500 font-bold dark:text-white transition-all" 
                                        required 
                                    />
                                    {errors.color && <p className="text-rose-500 text-[10px] font-bold mt-1 px-1">⚠️ {errors.color}</p>}
                                </div>
                                <div className="space-y-2 col-span-2 md:col-span-1">
                                    <label className="block text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest px-1">المقاعد (للركاب فقط)</label>
                                    <input 
                                        type="number" value={data.seats_count} onChange={e => setData('seats_count', e.target.value)} 
                                        min="2" max="8" 
                                        className="w-full bg-gray-50 dark:bg-gray-900/50 border-gray-100 dark:border-gray-700 rounded-2xl py-3.5 focus:ring-violet-500 font-bold dark:text-white transition-all" 
                                        required 
                                    />
                                    {errors.seats_count && <p className="text-rose-500 text-[10px] font-bold mt-1 px-1">⚠️ {errors.seats_count}</p>}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="block text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest px-1">رقم اللوحة</label>
                                <input 
                                    type="text" value={data.plate_number} onChange={e => setData('plate_number', e.target.value)} 
                                    dir="ltr" placeholder="10-12345" 
                                    className="w-full bg-gray-50 dark:bg-gray-900/50 border-gray-100 dark:border-gray-700 rounded-2xl py-4 focus:ring-violet-500 font-black text-lg dark:text-white text-center tracking-widest transition-all" 
                                    required 
                                />
                                {errors.plate_number && <p className="text-rose-500 text-[10px] font-bold mt-1 px-1">⚠️ {errors.plate_number}</p>}
                            </div>

                            <div className="space-y-3">
                                <label className="block text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest px-1 mb-2">صورة المركبة</label>
                                <DragDropZone 
                                    onFileSelect={(file) => setData('image', file)}
                                    label="اضغط هنا لإرفاق صورة واضحة لسيارتك"
                                    error={errors.image}
                                />
                                <p className="text-[10px] text-gray-400 text-center italic">تساعد صورة السيارة الركاب في العثور عليك بسرعة في أماكن التجمع.</p>
                            </div>

                            <div className="pt-8 flex flex-col md:flex-row gap-4">
                                <button 
                                    type="submit" 
                                    disabled={processing} 
                                    className="flex-1 bg-violet-600 hover:bg-violet-700 text-white font-black py-4 px-6 rounded-2xl shadow-xl shadow-violet-500/20 transition-all transform hover:-translate-y-1 active:scale-95 disabled:opacity-50"
                                >
                                    {processing ? 'جاري الحفظ...' : 'تسجيل المركبة بنجاح ✅'}
                                </button>
                                <Link 
                                    href={route('vehicles.index')} 
                                    className="px-10 py-4 bg-gray-50 dark:bg-gray-900/50 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 font-black rounded-2xl border border-gray-100 dark:border-gray-700 transition-all text-center"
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
