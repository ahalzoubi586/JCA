import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import MapInput from '@/Components/UI/MapInput';
import TimePicker from '@/Components/UI/TimePicker';
import Input from '@/Components/UI/Input';
import Select from '@/Components/UI/Select';
import Switch from '@/Components/UI/Switch';
import Button from '@/Components/UI/Button';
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
        departure_date: new Date().toLocaleDateString('en-CA'),
        departure_time_input: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
        leave_now: false,
        available_seats: 4,
        price_per_seat: 1.5,
        is_women_only: false,
        recurrence_type: 'none',
        recurrence_days: [],
        recurrence_end_date: '',
        from_governorate: 'Amman',
        to_governorate: 'Amman',
    });

    const { auth } = usePage().props;

    useEffect(() => {
        if (data.leave_now) {
            const now = new Date();
            setData({
                ...data,
                departure_date: now.toLocaleDateString('en-CA'),
                departure_time_input: now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
            });
        }
    }, [data.leave_now]);

    const selectedVehicle = useMemo(() => 
        vehicles.find(v => v.id.toString() === data.vehicle_id.toString()),
    [data.vehicle_id, vehicles]);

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
                <div className="max-w-3xl mx-auto px-4 py-12 text-center">
                    <div className="bg-amber-50 dark:bg-amber-900/10 p-12 rounded-[3.5rem] border-2 border-dashed border-amber-200 dark:border-amber-900/40">
                        <span className="text-8xl block mb-6 animate-bounce">🚘</span>
                        <h3 className="text-3xl font-black text-amber-900 dark:text-amber-400">لا يوجد لديك مركبات!</h3>
                        <p className="text-amber-700/70 dark:text-amber-500/60 mt-4 text-lg font-bold">يجب عليك إضافة مركبة واحدة على الأقل قبل أن تتمكن من إنشاء ونشر رحلاتك.</p>
                        <Link href={route('vehicles.create')} className="inline-block mt-10 bg-amber-500 hover:bg-amber-600 text-white px-10 py-5 rounded-3xl font-black transition shadow-2xl shadow-amber-500/40 active:scale-95">
                            + أضف سيارتك الأولى الآن
                        </Link>
                    </div>
                </div>
            </AuthenticatedLayout>
        );
    }

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-black leading-tight text-gray-800 dark:text-gray-200">🚀 نشر رحلة ذكية</h2>}>
            <Head title="إضافة رحلة جديدة" />
            
            <div className="max-w-5xl mx-auto px-4 py-12 relative">
                <div className="absolute top-0 inset-x-0 h-40 bg-gradient-to-b from-violet-600/10 to-transparent -z-10 rounded-t-[3rem]"></div>

                <div className="bg-white dark:bg-gray-800 rounded-[3rem] shadow-2xl overflow-hidden border border-gray-100 dark:border-gray-700/50">
                    <div className="bg-gradient-to-r from-violet-600 via-violet-700 to-indigo-800 px-10 py-12 text-white relative">
                        <div className="relative z-10">
                            <h3 className="text-4xl font-black tracking-tight">تفاصيل الرحلة</h3>
                            <p className="text-violet-100/80 text-lg mt-2 font-bold italic">خطط لرحلتك القادمة وساعد الركاب في التنقل معك بسهولة.</p>
                        </div>
                        <div className="absolute -right-8 -bottom-8 text-[120px] opacity-10 rotate-12 pointer-events-none italic font-black">WAIALNI</div>
                    </div>

                    <form onSubmit={submit} className="p-10 space-y-16">
                        {/* Section 1: Route */}
                        <section className="space-y-10">
                            <div className="flex items-center gap-4 border-b dark:border-gray-700 pb-4">
                                <div className="w-12 h-12 bg-violet-50 dark:bg-violet-900/20 rounded-2xl flex items-center justify-center text-2xl shadow-sm border border-violet-100 dark:border-violet-800">🗺️</div>
                                <h4 className="font-black text-2xl text-gray-900 dark:text-white">مسار الرحلة والوجهة</h4>
                            </div>

                            <div className="grid md:grid-cols-2 gap-12">
                                <div className="space-y-6">
                                    <Input 
                                        label="نقطة الانطلاق (من أين؟)"
                                        value={data.from_name} 
                                        onChange={e => setData('from_name', e.target.value)} 
                                        required 
                                        placeholder="مثال: الدوار السابع، عمان"
                                        error={errors.from_name}
                                    />
                                    <Select 
                                        label="المحافظة"
                                        value={data.from_governorate}
                                        onChange={e => setData('from_governorate', e.target.value)}
                                        required
                                    >
                                        {['Amman', 'Irbid', 'Zarqa', 'Mafraq', 'Balqa', 'Madaba', 'Karak', 'Tafilah', 'Ma\'an', 'Aqaba', 'Jerash', 'Ajloun'].map(g => (
                                            <option key={g} value={g}>{g}</option>
                                        ))}
                                    </Select>
                                    <div className="h-64 rounded-[2.5rem] overflow-hidden shadow-inner border dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                                        <MapInput lat={data.from_lat} lng={data.from_lng} onSelect={(lat, lng) => { setData('from_lat', lat); setData('from_lng', lng); }} />
                                    </div>
                                </div>
                                
                                <div className="space-y-6">
                                    <Input 
                                        label="نقطة الوصول (إلى أين؟)"
                                        value={data.to_name} 
                                        onChange={e => setData('to_name', e.target.value)} 
                                        required 
                                        placeholder="مثال: البوابة الشمالية للجامعة"
                                        error={errors.to_name}
                                    />
                                    <Select 
                                        label="المحافظة"
                                        value={data.to_governorate}
                                        onChange={e => setData('to_governorate', e.target.value)}
                                        required
                                    >
                                        {['Amman', 'Irbid', 'Zarqa', 'Mafraq', 'Balqa', 'Madaba', 'Karak', 'Tafilah', 'Ma\'an', 'Aqaba', 'Jerash', 'Ajloun'].map(g => (
                                            <option key={g} value={g}>{g}</option>
                                        ))}
                                    </Select>
                                    <div className="h-64 rounded-[2.5rem] overflow-hidden shadow-inner border dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                                        <MapInput lat={data.to_lat} lng={data.to_lng} onSelect={(lat, lng) => { setData('to_lat', lat); setData('to_lng', lng); }} />
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Section 2: Schedule */}
                        <section className="bg-gray-50 dark:bg-gray-900/50 p-10 rounded-[3rem] border border-gray-100 dark:border-gray-700/50 relative overflow-hidden ring-1 ring-gray-200 dark:ring-gray-700">
                            <div className="absolute top-0 right-0 w-48 h-48 bg-violet-600/5 rounded-full blur-3xl -mr-24 -mt-24"></div>
                            
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-10">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-white dark:bg-gray-800 rounded-2xl flex items-center justify-center text-2xl shadow-xl shadow-gray-200/50 dark:shadow-none border dark:border-gray-700">🗓️</div>
                                    <h4 className="font-black text-2xl text-gray-900 dark:text-white">جدولة الموعد</h4>
                                </div>
                                
                                <Switch 
                                    label="التحرك الآن 🚀" 
                                    checked={data.leave_now} 
                                    onChange={(val) => setData('leave_now', val)} 
                                    color="emerald"
                                    className="!p-3 !bg-emerald-50 dark:!bg-emerald-900/10 border border-emerald-100 dark:border-emerald-800/50 rounded-2xl"
                                />
                            </div>

                            <div className={`grid md:grid-cols-2 gap-12 transition-all duration-300 ${data.leave_now ? 'opacity-40 pointer-events-none grayscale' : ''}`}>
                                <Input 
                                    label="تاريخ الانطلاق"
                                    type="date"
                                    min={new Date().toLocaleDateString('en-CA')} // YYYY-MM-DD local
                                    value={data.departure_date} 
                                    onChange={e => setData('departure_date', e.target.value)} 
                                    required={!data.leave_now} 
                                    className="text-center"
                                />
                                <TimePicker 
                                    value={data.departure_time_input} 
                                    onChange={(val) => setData('departure_time_input', val)} 
                                    label="وقت الانطلاق"
                                />
                            </div>

                            {/* Recurrence Options */}
                            {!data.leave_now && (
                                <div className="mt-12 pt-10 border-t border-gray-200 dark:border-gray-700">
                                    <div className="flex items-center gap-4 mb-6">
                                        <div className="w-10 h-10 bg-violet-100 dark:bg-violet-900/30 rounded-xl flex items-center justify-center text-xl">🔄</div>
                                        <h5 className="font-black text-lg text-gray-900 dark:text-white">تكرار الرحلة (اختياري)</h5>
                                    </div>

                                    <div className="grid md:grid-cols-2 gap-8">
                                        <Select 
                                            label="نمط التكرار"
                                            value={data.recurrence_type}
                                            onChange={e => setData('recurrence_type', e.target.value)}
                                        >
                                            <option value="none">مرة واحدة فقط</option>
                                            <option value="daily">يومياً</option>
                                            <option value="weekly">أسبوعياً (أيام محددة)</option>
                                        </Select>

                                        {data.recurrence_type !== 'none' && (
                                            <Input 
                                                label="تاريخ انتهاء التكرار"
                                                type="date"
                                                min={data.departure_date}
                                                value={data.recurrence_end_date}
                                                onChange={e => setData('recurrence_end_date', e.target.value)}
                                                required
                                            />
                                        )}
                                    </div>

                                    {data.recurrence_type === 'weekly' && (
                                        <div className="mt-8">
                                            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-3">اختر أيام الأسبوع:</label>
                                            <div className="flex flex-wrap gap-2">
                                                {[
                                                    { id: 0, name: 'الأحد' },
                                                    { id: 1, name: 'الاثنين' },
                                                    { id: 2, name: 'الثلاثاء' },
                                                    { id: 3, name: 'الأربعاء' },
                                                    { id: 4, name: 'الخميس' },
                                                    { id: 5, name: 'الجمعة' },
                                                    { id: 6, name: 'السبت' },
                                                ].map((day) => (
                                                    <button
                                                        key={day.id}
                                                        type="button"
                                                        onClick={() => {
                                                            const newDays = data.recurrence_days.includes(day.id)
                                                                ? data.recurrence_days.filter(d => d !== day.id)
                                                                : [...data.recurrence_days, day.id];
                                                            setData('recurrence_days', newDays);
                                                        }}
                                                        className={`px-4 py-2 rounded-xl text-xs font-black transition-all border ${
                                                            data.recurrence_days.includes(day.id)
                                                                ? 'bg-violet-600 border-violet-600 text-white shadow-lg shadow-violet-600/30'
                                                                : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-500 hover:border-violet-300'
                                                        }`}
                                                    >
                                                        {day.name}
                                                    </button>
                                                ))}
                                            </div>
                                            {errors.recurrence_days && <p className="text-xs text-red-500 mt-1">{errors.recurrence_days}</p>}
                                        </div>
                                    )}
                                </div>
                            )}

                            {errors.departure_time && <p className="mt-6 text-rose-500 text-sm font-black bg-white dark:bg-gray-800 p-4 rounded-3xl border border-rose-100 dark:border-rose-900/30 text-center shadow-sm">⚠️ {errors.departure_time}</p>}
                        </section>

                        {/* Section 3: Vehicle & Pricing */}
                        <section className="space-y-10">
                            <div className="flex items-center gap-4 border-b dark:border-gray-700 pb-4">
                                <div className="w-12 h-12 bg-violet-50 dark:bg-violet-900/20 rounded-2xl flex items-center justify-center text-2xl shadow-sm border border-violet-100 dark:border-violet-800">🚘</div>
                                <h4 className="font-black text-2xl text-gray-900 dark:text-white">المركبة وتفاصيل الحجز</h4>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
                                <div className="md:col-span-6">
                                    <Select 
                                        label="اختيار المركبة من أسطولك"
                                        value={data.vehicle_id} 
                                        onChange={e => setData('vehicle_id', e.target.value)} 
                                        required 
                                        error={errors.vehicle_id}
                                        iconRight="🚗"
                                    >
                                        <option value="">-- اختر المركبة --</option>
                                        {vehicles.map(v => (
                                            <option key={v.id} value={v.id}>{v.make} {v.model} ({v.plate_number}) - {v.seats_count} ركاب</option>
                                        ))}
                                    </Select>
                                </div>

                                <div className="md:col-span-3">
                                    <Input 
                                        label="المقاعد المتاحة (للركاب فقط)"
                                        type="number" 
                                        min="1" 
                                        max={selectedVehicle?.seats_count || 4} 
                                        value={data.available_seats} 
                                        onChange={e => setData('available_seats', e.target.value)} 
                                        required 
                                        iconRight="💺"
                                        error={errors.available_seats}
                                        textAlign="center"
                                    />
                                    <p className="text-[9px] text-gray-400 text-center font-black mt-2 uppercase tracking-tighter italic">الحد الأقصى لسيارتك: {selectedVehicle?.seats_count || '-'}</p>
                                </div>

                                <div className="md:col-span-3">
                                    <Input 
                                        label="تكلفة المقعد (د.أ)"
                                        type="number" 
                                        step="0.25" min="0.5" 
                                        value={data.price_per_seat} 
                                        onChange={e => setData('price_per_seat', e.target.value)} 
                                        required 
                                        iconRight="💵"
                                        error={errors.price_per_seat}
                                        textAlign="center"
                                        className="text-emerald-600 dark:text-emerald-400"
                                    />
                                </div>
                            </div>
                        </section>

                        {/* Section 4: Privacy Settings */}
                        {auth.user.gender === 'female' && (
                            <div className="pt-4">
                                <Switch 
                                    label="رحلة مخصصة للسيدات فقط"
                                    description="تفعيل هذا الخيار سيحصر ظهور الرحلة والحجز فيها للسيدات فقط لضمان أقصى درجات الخصوصية."
                                    checked={data.is_women_only}
                                    onChange={(val) => setData('is_women_only', val)}
                                    icon="👩‍✈️"
                                    color="pink"
                                />
                            </div>
                        )}

                        {/* Actions */}
                        <div className="pt-12 flex flex-col sm:flex-row items-center gap-6 border-t dark:border-gray-700">
                            <Button 
                                type="submit" 
                                processing={processing} 
                                className="flex-1 text-xl py-6"
                            >
                                نشر الرحلة الذكية الآن 🚀
                            </Button>
                            <Link 
                                href={route('trips.index')} 
                                className="w-full sm:w-auto py-5 px-16 bg-gray-50 dark:bg-gray-900 text-gray-400 hover:text-gray-700 dark:hover:text-white font-black rounded-3xl border border-gray-100 dark:border-gray-700 transition-all text-center"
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

