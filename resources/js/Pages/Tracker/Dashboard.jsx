import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { useState } from 'react';
import Card from '@/Components/UI/Card';
import Input from '@/Components/UI/Input';
import Button from '@/Components/UI/Button';
import Badge from '@/Components/UI/Badge';
import { useEffect } from 'react';

export default function Dashboard({ trips: initialTrips, governorate }) {
    const [tripsList, setTripsList] = useState(initialTrips);
    const [searchQuery, setSearchQuery] = useState('');
    const [foundUsers, setFoundUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [isSearching, setIsSearching] = useState(false);

    useEffect(() => {
        const channel = window.Echo.channel(`governorate-${governorate}`);
        channel.listen('.trip.created', (e) => {
            setTripsList(prev => ({
                ...prev,
                data: [e.trip, ...prev.data],
                total: prev.total + 1
            }));
            
            // Optional: browser notification or simple alert
            console.log("New trip in your governorate!", e.trip);
        });

        return () => channel.stopListening('.trip.created');
    }, [governorate]);

    const { data, setData, post, processing, reset, errors } = useForm({
        amount: '',
        notes: '',
    });

    const searchUsers = async (q) => {
        if (!q) {
            setFoundUsers([]);
            return;
        }
        setIsSearching(true);
        try {
            const response = await fetch(route('tracker.search-user', { query: q }));
            const users = await response.json();
            setFoundUsers(users);
        } catch (e) {
            console.error(e);
        } finally {
            setIsSearching(false);
        }
    };

    const handleRecharge = (e) => {
        e.preventDefault();
        post(route('tracker.recharge', selectedUser.id), {
            onSuccess: () => {
                reset();
                setSelectedUser(null);
                setSearchQuery('');
                setFoundUsers([]);
            }
        });
    };

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-black text-gray-800 dark:text-gray-200">📍 لوحة تحكم المراقب - لمحافظة {governorate}</h2>}>
            <Head title={`مراقب ${governorate}`} />

            <div className="max-w-7xl mx-auto px-4 py-8 grid lg:grid-cols-12 gap-8">
                
                {/* Right: User Search & Recharge (Point of Sale) */}
                <div className="lg:col-span-4 space-y-6">
                    <Card className="!p-6 border-2 border-violet-100 dark:border-violet-900/30">
                        <h3 className="text-xl font-black text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                            <span>💳</span> شحن رصيد مستخدم
                        </h3>
                        
                        <div className="relative">
                            <Input 
                                placeholder="ابحث بالهاتف أو الاسم..."
                                value={searchQuery}
                                onChange={(e) => {
                                    setSearchQuery(e.target.value);
                                    searchUsers(e.target.value);
                                }}
                            />
                            {isSearching && <div className="absolute left-3 top-3 animate-spin">⏳</div>}
                        </div>

                        {foundUsers.length > 0 && !selectedUser && (
                            <div className="mt-4 bg-white dark:bg-gray-900 shadow-xl border dark:border-gray-700 rounded-2xl overflow-hidden divide-y dark:divide-gray-800">
                                {foundUsers.map(u => (
                                    <button 
                                        key={u.id}
                                        onClick={() => setSelectedUser(u)}
                                        className="w-full p-4 text-right hover:bg-violet-50 dark:hover:bg-violet-900/20 transition-colors flex items-center justify-between"
                                    >
                                        <div>
                                            <p className="font-bold text-gray-900 dark:text-white">{u.name}</p>
                                            <p className="text-xs text-gray-500">{u.phone}</p>
                                        </div>
                                        <span className="text-xs font-black text-violet-600 bg-violet-100 dark:bg-violet-900/40 px-2 py-0.5 rounded-lg">اختر</span>
                                    </button>
                                ))}
                            </div>
                        )}

                        {selectedUser && (
                            <form onSubmit={handleRecharge} className="mt-6 p-4 bg-gray-50 dark:bg-gray-900/50 rounded-2xl border-2 border-dashed border-violet-200 dark:border-violet-900/40 space-y-4">
                                <div className="flex items-center justify-between border-b dark:border-gray-700 pb-2 mb-2">
                                    <p className="font-black text-violet-700 dark:text-violet-400">{selectedUser.name}</p>
                                    <button type="button" onClick={() => setSelectedUser(null)} className="text-xs text-rose-500 underline">تغيير</button>
                                </div>
                                
                                <Input 
                                    label="المبلغ (د.أ)"
                                    type="number"
                                    min="1"
                                    value={data.amount}
                                    onChange={e => setData('amount', e.target.value)}
                                    required
                                />
                                <Input 
                                    label="ملاحظات"
                                    placeholder="رقم الوصل أو سبب الشحن"
                                    value={data.notes}
                                    onChange={e => setData('notes', e.target.value)}
                                />
                                
                                <Button type="submit" processing={processing} className="w-full">
                                    تأكيد الشحن الآن ✅
                                </Button>
                            </form>
                        )}

                        <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/10 rounded-xl border border-blue-100 dark:border-blue-900/30">
                            <p className="text-[10px] text-blue-700 dark:text-blue-400 font-bold leading-tight">
                                بصفتك مراقب محافظة، لديك صلاحية الإيداع المباشر في محافظ المستخدمين بعد استلام المبلغ النقدي منهم في نقطة البيع.
                            </p>
                        </div>
                    </Card>
                </div>

                {/* Left: Trips Tracking */}
                <div className="lg:col-span-8 space-y-6">
                    <div className="flex items-center justify-between">
                        <h3 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-3">
                            <span className="w-2 h-8 bg-emerald-500 rounded-full"></span>
                            الرحلات النشطة في {governorate}
                        </h3>
                        <Badge color="blue" className="!px-4">إجمالي: {tripsList.total}</Badge>
                    </div>

                    <div className="bg-white dark:bg-gray-800 rounded-[2.5rem] shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden">
                        <table className="w-full text-right">
                            <thead className="bg-gray-50 dark:bg-gray-900/50 text-gray-500 dark:text-gray-400 text-sm font-black uppercase tracking-wider">
                                <tr>
                                    <th className="px-6 py-4">السائق</th>
                                    <th className="px-6 py-4">المسار</th>
                                    <th className="px-6 py-4 text-center">المقاعد</th>
                                    <th className="px-6 py-4">التوقيت</th>
                                    <th className="px-6 py-4"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y dark:divide-gray-700">
                                {tripsList.data.map(trip => (
                                    <tr key={trip.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <img src={trip.driver.avatar_url} className="w-8 h-8 rounded-lg outline outline-2 outline-white dark:outline-gray-800" />
                                                <span className="text-sm font-bold text-gray-900 dark:text-white">{trip.driver.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-xs">
                                                <p className="font-black text-gray-700 dark:text-gray-300">{trip.from_name}</p>
                                                <p className="text-gray-400 mt-0.5">⬇️ {trip.to_name}</p>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <div className="inline-flex items-center gap-1.5 bg-gray-100 dark:bg-gray-900 px-3 py-1 rounded-full text-xs font-black">
                                                <span className="text-emerald-500">{trip.booked_seats}</span>
                                                <span className="text-gray-300 self-stretch border-l border-gray-300 dark:border-gray-700 mx-1"></span>
                                                <span className="text-gray-500">{trip.available_seats}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <p className="text-xs font-black text-gray-600 dark:text-gray-400">{trip.departure_time || 'الآن'}</p>
                                        </td>
                                        <td className="px-6 py-4 text-left">
                                            <Link href={route('trips.show', trip.id)} className="text-xs font-black text-violet-600 hover:underline">عرض الخريطة</Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        
                        {tripsList.data.length === 0 && (
                            <div className="py-20 text-center text-gray-400 font-bold italic">لا توجد رحلات مسجلة تحت نطاق محافظتك حالياً.</div>
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
