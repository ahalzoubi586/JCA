import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import Card from '@/Components/UI/Card';
import TripCard from '@/Components/UI/TripCard';
import { useState } from 'react';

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

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">الرحلات المتاحة</h2>}
        >
            <Head title="الرحلات المتاحة" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-6 flex flex-col md:flex-row gap-6">
                    
                    {/* Filters Sidebar */}
                    <div className="w-full md:w-1/3">
                        <div className="bg-white p-6 shadow sm:rounded-lg dark:bg-gray-800 border dark:border-gray-700">
                            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">تصفية الرحلات</h3>
                            <form onSubmit={submit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">من</label>
                                    <input 
                                        type="text" 
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white sm:text-sm"
                                        value={data.from}
                                        onChange={e => setData('from', e.target.value)}
                                        placeholder="عمان..."
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">إلى</label>
                                    <input 
                                        type="text" 
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white sm:text-sm"
                                        value={data.to}
                                        onChange={e => setData('to', e.target.value)}
                                        placeholder="الزرقاء..."
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">التاريخ</label>
                                    <input 
                                        type="date" 
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white sm:text-sm"
                                        value={data.date}
                                        onChange={e => setData('date', e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">السعر الأقصى (د.أ)</label>
                                    <input 
                                        type="number" 
                                        step="0.5"
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white sm:text-sm"
                                        value={data.max_price}
                                        onChange={e => setData('max_price', e.target.value)}
                                    />
                                </div>
                                {auth.user?.gender === 'female' && (
                                    <div className="flex items-center">
                                        <input 
                                            type="checkbox" 
                                            id="women_only"
                                            className="h-4 w-4 rounded border-gray-300 text-pink-600 focus:ring-pink-500 dark:border-gray-600 dark:bg-gray-700"
                                            checked={data.women_only}
                                            onChange={e => setData('women_only', e.target.checked)}
                                        />
                                        <label htmlFor="women_only" className="ml-2 block text-sm text-pink-600 font-bold mr-2">
                                            سيدات فقط 👩
                                        </label>
                                    </div>
                                )}
                                <div className="pt-4 flex gap-2">
                                    <button type="submit" disabled={processing} className="flex-1 justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-600">
                                        بحث
                                    </button>
                                    <Link href={route('trips.index')} className="py-2 px-4 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 dark:hover:bg-gray-600">
                                        إلغاء
                                    </Link>
                                </div>
                            </form>
                        </div>
                    </div>

                    {/* Trips List */}
                    <div className="w-full md:w-2/3">
                        <div className="flex justify-between items-center mb-4">
                            <p className="text-gray-500 dark:text-gray-400">تم العثور على {trips.meta?.total || trips.data.length} رحلة</p>
                            <Link href={route('trips.create')} className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-violet-600 hover:bg-violet-700 focus:outline-none dark:bg-violet-500 dark:hover:bg-violet-600">
                                + إضافة رحلة
                            </Link>
                        </div>

                        {trips.data.length > 0 ? (
                            <div className="space-y-4">
                                {trips.data.map(trip => (
                                    <TripCard 
                                        key={trip.id}
                                        trip={trip}
                                        actionLabel="التفاصيل والحجز"
                                        actionUrl={route('trips.show', trip.id)}
                                        variant="passenger"
                                        className="bg-white"
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="bg-white p-10 text-center shadow sm:rounded-lg dark:bg-gray-800 border dark:border-gray-700">
                                <p className="text-gray-500 dark:text-gray-400">لم يتم العثور على رحلات تطابق بحثك.</p>
                                <button
                                    onClick={() => setData({ from: '', to: '', date: '', max_price: '', women_only: false })}
                                    className="mt-4 text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 text-sm font-medium"
                                >
                                    مسح عوامل التصفية
                                </button>
                            </div>
                        )}

                        {/* Pagination */}
                        {trips.meta && trips.meta.last_page > 1 && (
                            <div className="mt-6 flex justify-center gap-2">
                                {trips.meta.links.map((link, k) => (
                                    <Link
                                        key={k}
                                        href={link.url || '#'}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                        className={`px-4 py-2 border rounded-md text-sm font-medium ${
                                            link.active 
                                                ? 'bg-indigo-600 text-white border-indigo-600 dark:bg-indigo-500 dark:border-indigo-500' 
                                                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600 dark:hover:bg-gray-700'
                                        } ${!link.url ? 'opacity-50 cursor-not-allowed' : ''}`}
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
