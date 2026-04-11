import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import MapInput from '@/Components/UI/MapInput';
import { useState, useEffect } from 'react';

export default function Create({ vehicles }) {
    const { data, setData, post, processing, errors, transform } = useForm({
        vehicle_id: vehicles.length > 0 ? vehicles[0].id : '',
        from_name: '',
        from_lat: 31.9539,
        from_lng: 35.9106,
        to_name: '',
        to_lat: 31.9539,
        to_lng: 35.9106,
        departure_date: '',
        departure_time_input: '',
        available_seats: 4,
        price_per_seat: 1.5,
        is_women_only: false,
    });

    const submit = (e) => {
        e.preventDefault();
        transform((data) => ({
            ...data,
            departure_time: `${data.departure_date} ${data.departure_time_input}:00`,
        }));
        post(route('trips.store'));
    };

    if (vehicles.length === 0) {
        return (
            <AuthenticatedLayout header={<h2 className="text-xl font-bold text-gray-800 dark:text-gray-200">إضافة رحلة جديدة</h2>}>
                <div className="max-w-3xl mx-auto px-4 py-12">
                    <div className="bg-amber-50 border-l-4 border-amber-500 p-6 rounded-2xl flex items-center gap-4 shadow-sm">
                        <span className="text-4xl text-amber-500">🚘</span>
                        <div>
                            <h3 className="text-xl font-bold text-amber-800">لا يوجد لديك مركبات!</h3>
                            <p className="text-amber-700 mt-1">يجب عليك إضافة مركبة واحدة على الأقل قبل أن تتمكن من إنشاء ونشر رحلاتك.</p>
                            <Link href={route('vehicles.create')} className="inline-block mt-4 bg-amber-500 hover:bg-amber-600 text-white px-5 py-2 rounded-xl font-bold transition shadow">
                                + إضافة مركبة الآن
                            </Link>
                        </div>
                    </div>
                </div>
            </AuthenticatedLayout>
        );
    }

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-bold leading-tight text-gray-800 dark:text-gray-200">نشر رحلة جديدة 🚀</h2>}>
            <Head title="إضافة رحلة جديدة" />
            
            <div className="max-w-4xl mx-auto px-4 py-10 relative">
                
                {/* Decorative header */}
                <div className="absolute top-0 inset-x-0 h-40 bg-gradient-to-b from-violet-600/10 to-transparent -z-10 rounded-t-3xl"></div>

                <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl overflow-hidden border border-gray-100 dark:border-gray-700">
                    <div className="bg-gradient-to-r from-violet-600 to-indigo-700 px-8 py-6 text-white">
                        <h3 className="text-2xl font-black">تفاصيل الرحلة</h3>
                        <p className="text-violet-100 text-sm mt-1">املأ تفاصيل رحلتك ليتمكن الركاب من حجز مقاعدهم معك.</p>
                    </div>

                    <form onSubmit={submit} className="p-8 space-y-10">
                        {/* Section 1: Route */}
                        <section className="space-y-6">
                            <h4 className="flex items-center gap-2 font-bold text-lg text-gray-900 dark:text-white border-b-2 border-gray-100 dark:border-gray-700 pb-2">
                                <span>🗺️</span> مسار الرحلة
                            </h4>
                            <div className="grid md:grid-cols-2 gap-8">
                                <div className="space-y-2">
                                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300">نقطة الانطلاق (من أين؟)</label>
                                    <input 
                                        type="text" 
                                        value={data.from_name} 
                                        onChange={e => setData('from_name', e.target.value)} 
                                        required 
                                        className="block w-full rounded-xl border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-violet-500 transition shadow-sm" 
                                        placeholder="مثال: الدوار السابع، عمان" 
                                    />
                                    <div className="h-48 rounded-xl overflow-hidden shadow-inner mt-2 border border-gray-200 dark:border-gray-600">
                                        <MapInput lat={data.from_lat} lng={data.from_lng} onSelect={(lat, lng) => { setData('from_lat', lat); setData('from_lng', lng); }} />
                                    </div>
                                    {errors.from_name && <p className="text-rose-500 text-xs font-bold">{errors.from_name}</p>}
                                </div>
                                
                                <div className="space-y-2">
                                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300">نقطة الوصول (إلى أين؟)</label>
                                    <input 
                                        type="text" 
                                        value={data.to_name} 
                                        onChange={e => setData('to_name', e.target.value)} 
                                        required 
                                        className="block w-full rounded-xl border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-violet-500 transition shadow-sm" 
                                        placeholder="مثال: البوابة الشمالية للجامعة" 
                                    />
                                    <div className="h-48 rounded-xl overflow-hidden shadow-inner mt-2 border border-gray-200 dark:border-gray-600">
                                        <MapInput lat={data.to_lat} lng={data.to_lng} onSelect={(lat, lng) => { setData('to_lat', lat); setData('to_lng', lng); }} />
                                    </div>
                                    {errors.to_name && <p className="text-rose-500 text-xs font-bold">{errors.to_name}</p>}
                                </div>
                            </div>
                        </section>

                        {/* Section 2: Date & Time */}
                        <section className="space-y-6 bg-gray-50 dark:bg-gray-800/50 p-6 rounded-2xl border border-gray-200 dark:border-gray-700">
                            <h4 className="flex items-center gap-2 font-bold text-lg text-gray-900 dark:text-white pb-2 border-b-2 border-gray-200 dark:border-gray-600">
                                <span>🗓️</span> موعد الرحلة
                            </h4>
                            <div className="grid md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">تاريخ الانطلاق</label>
                                    <input 
                                        type="date" 
                                        value={data.departure_date} 
                                        onChange={e => setData('departure_date', e.target.value)} 
                                        required 
                                        className="w-full rounded-xl border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:border-violet-500 focus:ring-violet-500 shadow-sm transition"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">وقت الانطلاق</label>
                                    <input 
                                        type="time" 
                                        value={data.departure_time_input} 
                                        onChange={e => setData('departure_time_input', e.target.value)} 
                                        required 
                                        className="w-full rounded-xl border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:border-violet-500 focus:ring-violet-500 shadow-sm transition"
                                    />
                                </div>
                            </div>
                            {errors.departure_time && <p className="text-rose-500 text-sm font-bold bg-rose-50 p-2 rounded-lg">⚠️ {errors.departure_time}</p>}
                        </section>

                        {/* Section 3: Vehicle & Pricing */}
                        <section className="space-y-6">
                            <h4 className="flex items-center gap-2 font-bold text-lg text-gray-900 dark:text-white border-b-2 border-gray-100 dark:border-gray-700 pb-2">
                                <span>🚘</span> المركبة وتفاصيل الحجز
                            </h4>
                            <div className="grid md:grid-cols-3 gap-6">
                                <div className="md:col-span-1">
                                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">المركبة</label>
                                    <select 
                                        value={data.vehicle_id} 
                                        onChange={e => setData('vehicle_id', e.target.value)} 
                                        required 
                                        className="w-full rounded-xl border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-violet-500 shadow-sm"
                                    >
                                        <option value="">-- اختر المركبة --</option>
                                        {vehicles.map(v => (
                                            <option key={v.id} value={v.id}>{v.make} {v.model} ({v.plate_number})</option>
                                        ))}
                                    </select>
                                    {errors.vehicle_id && <p className="text-rose-500 text-xs font-bold mt-1">{errors.vehicle_id}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">عدد المقاعد</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-gray-400">💺</div>
                                        <input 
                                            type="number" 
                                            min="1" max="7" 
                                            value={data.available_seats} 
                                            onChange={e => setData('available_seats', e.target.value)} 
                                            required 
                                            className="w-full rounded-xl border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-violet-500 shadow-sm pl-4 pr-10 text-center font-bold" 
                                        />
                                    </div>
                                    {errors.available_seats && <p className="text-rose-500 text-xs font-bold mt-1">{errors.available_seats}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">تكلفة المقعد (د.أ)</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-gray-400">💵</div>
                                        <input 
                                            type="number" 
                                            step="0.25" min="0.5" 
                                            value={data.price_per_seat} 
                                            onChange={e => setData('price_per_seat', e.target.value)} 
                                            required 
                                            className="w-full rounded-xl border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-violet-500 shadow-sm pl-4 pr-10 text-center font-bold text-emerald-600 dark:text-emerald-400" 
                                        />
                                    </div>
                                    {errors.price_per_seat && <p className="text-rose-500 text-xs font-bold mt-1">{errors.price_per_seat}</p>}
                                </div>
                            </div>
                        </section>

                        {/* Section 4: Privacy Settings */}
                        <section className="bg-pink-50 dark:bg-pink-900/10 p-5 rounded-2xl border border-pink-100 dark:border-pink-900/30">
                            <div className="flex items-center gap-4">
                                <div className="bg-pink-100 dark:bg-pink-500/20 text-pink-600 p-3 rounded-full shrink-0">
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
                                </div>
                                <div>
                                    <label htmlFor="is_women_only" className="font-bold text-pink-700 dark:text-pink-400 block cursor-pointer">رحلة مخصصة للسيدات فقط</label>
                                    <p className="text-sm text-pink-600/80 dark:text-pink-400/80">تفعيل هذا الخيار سيخفي الرحلة عن الرجال ويسمح للسيدات فقط بحجز المقاعد.</p>
                                </div>
                                <div className="mr-auto shrink-0 pr-4">
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input type="checkbox" id="is_women_only" checked={data.is_women_only} onChange={e => setData('is_women_only', e.target.checked)} className="sr-only peer" />
                                        <div className="w-14 h-7 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-pink-300 dark:peer-focus:ring-pink-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:-translate-x-full rtl:peer-checked:after:translate-x-[-100%] peer-checked:bg-pink-500 after:content-[''] after:absolute after:top-[2px] after:right-[2px] rtl:after:left-[2px] rtl:after:right-auto after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all dark:border-gray-600"></div>
                                    </label>
                                </div>
                            </div>
                        </section>

                        {/* Actions */}
                        <div className="pt-6 flex flex-col sm:flex-row items-center gap-4 border-t dark:border-gray-700">
                            <button 
                                type="submit" 
                                disabled={processing} 
                                className="w-full sm:w-auto flex-1 flex justify-center items-center gap-2 py-4 px-8 shadow-xl text-lg font-black rounded-xl text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 focus:outline-none focus:ring-4 focus:ring-violet-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-0.5"
                            >
                                {processing ? 'جاري النشر...' : 'نشر الرحلة الآن 🚀'}
                            </button>
                            <Link 
                                href={route('trips.index')} 
                                className="w-full sm:w-auto py-4 px-8 border-2 border-gray-200 dark:border-gray-600 shadow-sm text-lg font-bold rounded-xl text-gray-700 bg-white hover:bg-gray-50 focus:outline-none dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 transition-all text-center"
                            >
                                إلغاء وعودة
                            </Link>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
