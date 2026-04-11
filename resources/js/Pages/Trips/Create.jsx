import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import MapInput from '@/Components/UI/MapInput';
import TimePicker from '@/Components/UI/TimePicker';
import { useState, useEffect, useMemo } from 'react';

export default function Create({ vehicles }) {
    const { data, setData, post, processing, errors, transform } = useForm({
        vehicle_id: vehicles.length > 0 ? vehicles[0].id : '',
        from_name: '',
        from_lat: 31.9539,
        from_lng: 35.9106,
        to_name: '',
        to_lat: 31.9539,
        to_lng: 35.9106,
        departure_date: new Date().toISOString().split('T')[0],
        departure_time_input: '08:00',
        available_seats: 4,
        price_per_seat: 1.5,
        is_women_only: false,
    });

    // Find selected vehicle to get max seats
    const selectedVehicle = useMemo(() => 
        vehicles.find(v => v.id.toString() === data.vehicle_id.toString()),
    [data.vehicle_id, vehicles]);

    // Update max seats when vehicle changes
    useEffect(() => {
        if (selectedVehicle) {
            const max = selectedVehicle.seats_count || 4;
            if (data.available_seats > max) {
                setData('available_seats', max);
            }
        }
    }, [selectedVehicle]);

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
            <AuthenticatedLayout header={<h2 className="text-xl font-black text-gray-800 dark:text-gray-200">إضافة رحلة جديدة</h2>}>
                <div className="max-w-3xl mx-auto px-4 py-12">
                    <div className="bg-amber-50 dark:bg-amber-900/10 border-r-4 border-amber-500 p-8 rounded-3xl flex flex-col sm:flex-row items-center gap-6 shadow-sm border border-amber-100 dark:border-amber-900/20">
                        <span className="text-6xl">🚘</span>
                        <div className="text-center sm:text-right">
                            <h3 className="text-2xl font-black text-amber-800 dark:text-amber-400">لا يوجد لديك مركبات!</h3>
                            <p className="text-amber-700 dark:text-amber-500/80 mt-2 font-bold">يجب عليك إضافة مركبة واحدة على الأقل قبل أن تتمكن من إنشاء ونشر رحلاتك لخدمة الركاب.</p>
                            <Link href={route('vehicles.create')} className="inline-block mt-6 bg-amber-500 hover:bg-amber-600 text-white px-8 py-3 rounded-2xl font-black transition shadow-xl shadow-amber-500/20 active:scale-95">
                                + أضف سيارتك الآن
                            </Link>
                        </div>
                    </div>
                </div>
            </AuthenticatedLayout>
        );
    }

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-black leading-tight text-gray-800 dark:text-gray-200">🚀 نشر رحلة ذكية</h2>}>
            <Head title="إضافة رحلة جديدة" />
            
            <div className="max-w-5xl mx-auto px-4 py-10 relative">
                
                <div className="absolute top-0 inset-x-0 h-40 bg-gradient-to-b from-violet-600/10 to-transparent -z-10 rounded-t-3xl"></div>

                <div className="bg-white dark:bg-gray-800 rounded-[2.5rem] shadow-2xl overflow-hidden border border-gray-100 dark:border-gray-700">
                    <div className="bg-gradient-to-r from-violet-600 via-violet-700 to-indigo-800 px-10 py-10 text-white relative overflow-hidden">
                        <div className="relative z-10">
                            <h3 className="text-3xl font-black tracking-tight">تفاصيل الرحلة</h3>
                            <p className="text-violet-100 text-sm mt-2 font-medium">خطط لرحلتك القادمة وساعد الركاب في التنقل معك بسهولة.</p>
                        </div>
                        <div className="absolute -right-8 -bottom-8 text-[120px] opacity-10 rotate-12 pointer-events-none italic font-black">WAIALNI</div>
                    </div>

                    <form onSubmit={submit} className="p-10 space-y-12">
                        {/* Section 1: Route */}
                        <section className="space-y-8">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-violet-50 dark:bg-violet-900/20 rounded-xl flex items-center justify-center text-xl shadow-sm border border-violet-100 dark:border-violet-800">🗺️</div>
                                <h4 className="font-black text-xl text-gray-900 dark:text-white">مسار الرحلة والوجهة</h4>
                            </div>

                            <div className="grid md:grid-cols-2 gap-10">
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-1">نقطة الانطلاق (من أين؟)</label>
                                        <input 
                                            type="text" 
                                            value={data.from_name} 
                                            onChange={e => setData('from_name', e.target.value)} 
                                            required 
                                            className="block w-full rounded-2xl border-gray-100 dark:border-gray-700 dark:bg-gray-900/50 dark:text-white focus:ring-4 focus:ring-violet-500/10 focus:border-violet-500 transition-all py-3.5 font-bold shadow-sm" 
                                            placeholder="مثال: الدوار السابع" 
                                        />
                                    </div>
                                    <div className="h-56 rounded-3xl overflow-hidden shadow-inner border dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                                        <MapInput lat={data.from_lat} lng={data.from_lng} onSelect={(lat, lng) => { setData('from_lat', lat); setData('from_lng', lng); }} />
                                    </div>
                                    {errors.from_name && <p className="text-rose-500 text-xs font-bold px-2">⚠️ {errors.from_name}</p>}
                                </div>
                                
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-1">نقطة الوصول (إلى أين؟)</label>
                                        <input 
                                            type="text" 
                                            value={data.to_name} 
                                            onChange={e => setData('to_name', e.target.value)} 
                                            required 
                                            className="block w-full rounded-2xl border-gray-100 dark:border-gray-700 dark:bg-gray-900/50 dark:text-white focus:ring-4 focus:ring-violet-500/10 focus:border-violet-500 transition-all py-3.5 font-bold shadow-sm" 
                                            placeholder="مثال: الجامعة الهاشمية" 
                                        />
                                    </div>
                                    <div className="h-56 rounded-3xl overflow-hidden shadow-inner border dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                                        <MapInput lat={data.to_lat} lng={data.to_lng} onSelect={(lat, lng) => { setData('to_lat', lat); setData('to_lng', lng); }} />
                                    </div>
                                    {errors.to_name && <p className="text-rose-500 text-xs font-bold px-2">⚠️ {errors.to_name}</p>}
                                </div>
                            </div>
                        </section>

                        {/* Section 2: Date & Time */}
                        <section className="bg-gray-50 dark:bg-gray-900/50 p-8 rounded-[2rem] border border-gray-100 dark:border-gray-700/50 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-violet-600/5 rounded-full blur-3xl -mr-16 -mt-16"></div>
                            
                            <div className="flex items-center gap-4 mb-8">
                                <div className="w-10 h-10 bg-white dark:bg-gray-800 rounded-xl flex items-center justify-center text-xl shadow-sm">🗓️</div>
                                <h4 className="font-black text-xl text-gray-900 dark:text-white">جدولة الموعد</h4>
                            </div>

                            <div className="grid md:grid-cols-2 gap-10">
                                <div className="space-y-2">
                                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-1">تاريخ الانطلاق</label>
                                    <input 
                                        type="date" 
                                        value={data.departure_date} 
                                        onChange={e => setData('departure_date', e.target.value)} 
                                        required 
                                        className="w-full rounded-2xl border-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-white focus:ring-4 focus:ring-violet-500/10 focus:border-violet-500 py-3.5 font-black text-center shadow-sm transition-all"
                                    />
                                </div>
                                <TimePicker 
                                    value={data.departure_time_input} 
                                    onChange={(val) => setData('departure_time_input', val)} 
                                    label="وقت الانطلاق (Lists)"
                                />
                            </div>
                            {errors.departure_time && <p className="mt-4 text-rose-500 text-sm font-bold bg-rose-50 dark:bg-rose-900/20 p-3 rounded-2xl border border-rose-100 dark:border-rose-900/30">⚠️ {errors.departure_time}</p>}
                        </section>

                        {/* Section 3: Vehicle & Pricing */}
                        <section className="space-y-8">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-violet-50 dark:bg-violet-900/20 rounded-xl flex items-center justify-center text-xl shadow-sm border border-violet-100 dark:border-violet-800">🚘</div>
                                <h4 className="font-black text-xl text-gray-900 dark:text-white">المركبة وتفاصيل الحجز</h4>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                                <div className="md:col-span-6 space-y-2">
                                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-1">اختيار المركبة</label>
                                    <select 
                                        value={data.vehicle_id} 
                                        onChange={e => setData('vehicle_id', e.target.value)} 
                                        required 
                                        className="w-full rounded-2xl border-gray-100 dark:border-gray-700 dark:bg-gray-900/50 dark:text-white focus:ring-4 focus:ring-violet-500/10 py-3.5 font-bold shadow-sm"
                                    >
                                        <option value="">-- اختر المركبة من أسطولك --</option>
                                        {vehicles.map(v => (
                                            <option key={v.id} value={v.id}>{v.make} {v.model} ({v.plate_number}) - {v.seats_count} ركاب</option>
                                        ))}
                                    </select>
                                    {errors.vehicle_id && <p className="text-rose-500 text-xs font-bold mt-1 px-2">⚠️ {errors.vehicle_id}</p>}
                                </div>

                                <div className="md:col-span-3 space-y-2">
                                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-1">عدد المقاعد المتاحة</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-xl">💺</div>
                                        <input 
                                            type="number" 
                                            min="1" 
                                            max={selectedVehicle?.seats_count || 4} 
                                            value={data.available_seats} 
                                            onChange={e => setData('available_seats', e.target.value)} 
                                            required 
                                            className="w-full rounded-2xl border-gray-100 dark:border-gray-700 dark:bg-gray-900/50 dark:text-white focus:ring-4 focus:ring-violet-500/10 py-3.5 pl-4 pr-12 text-center font-black text-lg" 
                                        />
                                    </div>
                                    <p className="text-[9px] text-gray-400 text-center font-bold">الأقصى لهذه السيارة: {selectedVehicle?.seats_count || '-'}</p>
                                    {errors.available_seats && <p className="text-rose-500 text-xs font-bold mt-1">⚠️ {errors.available_seats}</p>}
                                </div>

                                <div className="md:col-span-3 space-y-2">
                                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-1">تكلفة المقعد (د.أ)</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-xl">💵</div>
                                        <input 
                                            type="number" 
                                            step="0.25" min="0.5" 
                                            value={data.price_per_seat} 
                                            onChange={e => setData('price_per_seat', e.target.value)} 
                                            required 
                                            className="w-full rounded-2xl border-gray-100 dark:border-gray-700 dark:bg-gray-900/50 focus:ring-4 focus:ring-violet-500/10 py-3.5 pl-4 pr-12 text-center font-black text-xl text-emerald-600 dark:text-emerald-400" 
                                        />
                                    </div>
                                    {errors.price_per_seat && <p className="text-rose-500 text-xs font-bold mt-1">⚠️ {errors.price_per_seat}</p>}
                                </div>
                            </div>
                        </section>

                        {/* Section 4: Privacy Settings */}
                        <section className="bg-gradient-to-br from-pink-50 to-rose-50 dark:from-pink-900/10 dark:to-rose-900/10 p-8 rounded-[2rem] border border-pink-100 dark:border-pink-900/30 relative overflow-hidden">
                            <div className="absolute -left-4 -bottom-4 w-24 h-24 bg-pink-500/5 rounded-full blur-2xl"></div>
                            
                            <div className="flex flex-col sm:flex-row items-center gap-6 relative z-10">
                                <div className="w-16 h-16 bg-white dark:bg-pink-500/20 text-pink-500 rounded-2xl flex items-center justify-center text-3xl shadow-xl shadow-pink-500/10 border border-pink-50 dark:border-pink-500/30">
                                    👩‍✈️
                                </div>
                                <div className="flex-1 text-center sm:text-right">
                                    <h4 className="font-black text-xl text-pink-700 dark:text-pink-400">رحلة مخصصة للسيدات</h4>
                                    <p className="text-sm font-bold text-pink-600/70 dark:text-pink-400/60 mt-1">عند تفعيل هذا الخيار، ستظهر الرحلة للسيدات فقط ولن يتمكن الرجال من رؤيتها أو الحجز فيها.</p>
                                </div>
                                <div className="sm:mr-auto shrink-0 px-4">
                                    <label className="relative inline-flex items-center cursor-pointer group">
                                        <input 
                                            type="checkbox" 
                                            id="is_women_only" 
                                            checked={data.is_women_only} 
                                            onChange={e => setData('is_women_only', e.target.checked)} 
                                            className="sr-only peer" 
                                        />
                                        <div className="relative w-20 h-10 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-10 rtl:peer-checked:after:-translate-x-10 peer-checked:bg-pink-500 after:content-[''] after:absolute after:top-[4px] after:left-[4px] rtl:after:right-[4px] rtl:after:left-auto after:bg-white after:rounded-full after:h-8 after:w-8 after:transition-all after:shadow-lg peer-checked:after:shadow-pink-900/40 border-4 border-transparent group-hover:scale-110 transition-transform"></div>
                                    </label>
                                </div>
                            </div>
                        </section>

                        {/* Actions */}
                        <div className="pt-10 flex flex-col sm:flex-row items-center gap-6 border-t dark:border-gray-700">
                            <button 
                                type="submit" 
                                disabled={processing} 
                                className="w-full sm:w-auto flex-1 flex justify-center items-center gap-3 py-5 px-10 shadow-2xl shadow-violet-500/30 text-xl font-black rounded-2xl text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 focus:outline-none focus:ring-4 focus:ring-violet-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-1 active:scale-95"
                            >
                                {processing ? (
                                    <>
                                        <svg className="animate-spin h-6 w-6 text-white" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        جاري النشر...
                                    </>
                                ) : (
                                    <>
                                        <span>نشر الرحلة الآن</span>
                                        <span className="text-2xl">🚀</span>
                                    </>
                                )}
                            </button>
                            <Link 
                                href={route('trips.index')} 
                                className="w-full sm:w-auto py-5 px-12 border-2 border-gray-100 dark:border-gray-700 text-lg font-black rounded-2xl text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 bg-gray-50 dark:bg-gray-900/50 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all text-center"
                            >
                                إلغاء
                            </Link>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

