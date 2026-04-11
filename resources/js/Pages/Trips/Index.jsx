import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm, router } from '@inertiajs/react';
import Card from '@/Components/UI/Card';
import TripCard from '@/Components/UI/TripCard';
import Input from '@/Components/UI/Input';
import Button from '@/Components/UI/Button';
import React from 'react';

export default function Index({ auth, trips, filters }) {
    const { data, setData, get, processing } = useForm({
        from: filters.from || '',
        to: filters.to || '',
        date: filters.date || '',
        max_price: filters.max_price || '',
        women_only: filters.women_only || false,
    });

    const submit = (e) => {
        e.preventDefault();
        get(route('trips.index'), { preserveState: true });
    };

    const clearFilters = () => {
        router.get(route('trips.index'));
    };

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-black leading-tight text-gray-800 dark:text-gray-200">اكتشف الرحلات المتاحة</h2>}
        >
            <Head title="الرحلات المتاحة" />

            <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col lg:flex-row gap-8">
                    
                    {/* Filters Sidebar */}
                    <aside className="w-full lg:w-80 shrink-0">
                        <Card className="p-6 sticky top-24">
                            <div className="flex items-center gap-2 mb-6">
                                <span className="text-xl">🔍</span>
                                <h3 className="text-lg font-black text-gray-900 dark:text-white">تصفية البحث</h3>
                            </div>

                            <form onSubmit={submit} className="space-y-6">
                                <Input 
                                    label="نقطة الانطلاق (من)"
                                    value={data.from}
                                    onChange={e => setData('from', e.target.value)}
                                    placeholder="مثلاً: عمان..."
                                    iconRight="📍"
                                />
                                
                                <Input 
                                    label="الوجهة (إلى)"
                                    value={data.to}
                                    onChange={e => setData('to', e.target.value)}
                                    placeholder="مثلاً: العقبة..."
                                    iconRight="🏁"
                                />

                                <Input 
                                    label="تاريخ الرحلة"
                                    type="date"
                                    value={data.date}
                                    onChange={e => setData('date', e.target.value)}
                                    iconRight="📅"
                                />

                                <Input 
                                    label="السعر الأقصى"
                                    type="number"
                                    value={data.max_price}
                                    onChange={e => setData('max_price', e.target.value)}
                                    placeholder="0.00"
                                    iconRight="💵"
                                />

                                {auth.user?.gender === 'female' && (
                                    <div className="flex items-center gap-3 p-3 bg-pink-50 dark:bg-pink-900/10 rounded-xl border border-pink-100 dark:border-pink-900/30">
                                        <input 
                                            type="checkbox" 
                                            id="women_only"
                                            className="h-5 w-5 rounded-lg border-pink-300 text-pink-600 focus:ring-pink-500 transition-all cursor-pointer"
                                            checked={data.women_only}
                                            onChange={e => setData('women_only', e.target.checked)}
                                        />
                                        <label htmlFor="women_only" className="text-sm font-black text-pink-700 dark:text-pink-400 cursor-pointer select-none">
                                            رحلات للسيدات فقط 👩
                                        </label>
                                    </div>
                                )}

                                <div className="flex flex-col gap-3 pt-4">
                                    <Button type="submit" processing={processing} iconRight="🔍">
                                        بحث عن رحلات
                                    </Button>
                                    <Button variant="ghost" type="button" onClick={clearFilters} iconRight="🔄">
                                        مسح عوامل التصفية
                                    </Button>
                                </div>
                            </form>
                        </Card>
                    </aside>

                    {/* Trips List */}
                    <div className="flex-1">
                        <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
                            <div>
                                <h4 className="text-xl font-black text-gray-900 dark:text-white">نتائج البحث</h4>
                                <p className="text-sm text-gray-500 font-medium">تم العثور على {trips.total || trips.data.length} رحلة مفعّلة</p>
                            </div>
                            <Button 
                                as={Link} 
                                href={route('trips.create')} 
                                size="sm" 
                                iconRight="➕"
                            >
                                إضافة رحلة جديدة
                            </Button>
                        </div>

                        {trips.data.length > 0 ? (
                            <div className="space-y-6">
                                {trips.data.map(trip => (
                                    <TripCard 
                                        key={trip.id}
                                        trip={trip}
                                        actionLabel="عرض التفاصيل والحجز"
                                        actionUrl={route('trips.show', trip.id)}
                                        variant="passenger"
                                    />
                                ))}
                            </div>
                        ) : (
                            <Card className="p-16 text-center">
                                <div className="text-6xl mb-6">🏜️</div>
                                <h3 className="text-xl font-black text-gray-900 dark:text-white mb-2">لا توجد نتائج!</h3>
                                <p className="text-gray-500 dark:text-gray-400 max-w-sm mx-auto mb-8 font-medium">
                                    للأسف لم نجد أي رحلات تطابق معايير بحثك حالياً. حاول تغيير الفلاتر أو مسحها للبحث من جديد.
                                </p>
                                <Button variant="secondary" onClick={clearFilters} iconRight="🔄">
                                    إعادة ضبط البحث
                                </Button>
                            </Card>
                        )}

                        {/* Pagination */}
                        {trips.links && trips.last_page > 1 && (
                            <div className="mt-12 flex justify-center items-center gap-2 flex-wrap">
                                {trips.links.map((link, k) => (
                                    <Link
                                        key={k}
                                        href={link.url || '#'}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                        className={`
                                            px-4 py-2 rounded-xl text-sm font-black transition-all
                                            ${link.active 
                                                ? 'bg-violet-600 text-white shadow-lg shadow-violet-500/20' 
                                                : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-violet-50 dark:hover:bg-violet-900/20'
                                            }
                                            ${!link.url ? 'opacity-30 cursor-not-allowed' : ''}
                                        `}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
