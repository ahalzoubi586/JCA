import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import Card from '@/Components/UI/Card';
import Badge from '@/Components/UI/Badge';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

export default function Index({ stats, recentUsers, signupChart, revenueChart }) {
    const statCards = [
        { label: 'إجمالي المستخدمين', value: stats.total_users, icon: '👥', color: 'violet' },
        { label: 'إجمالي الرحلات', value: stats.total_trips, icon: '🗺️', color: 'blue' },
        { label: 'رحلات نشطة', value: stats.active_trips, icon: '✅', color: 'emerald' },
        { label: 'إجمالي الحجوزات', value: stats.total_bookings, icon: '🎫', color: 'amber' },
        { label: 'بانتظار التوثيق', value: stats.pending_verifications, icon: '⏳', color: 'rose' },
        { label: 'إيرادات المنصة', value: `${stats.total_revenue} JOD`, icon: '💰', color: 'emerald' },
    ];

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-bold text-gray-800 dark:text-gray-200">لوحة الإدارة المركزية</h2>}>
            <Head title="لوحة الإدارة" />

            <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    {statCards.map((s) => (
                        <Card key={s.label} className="text-center py-6 hover:shadow-md transition border-b-4 border-b-violet-500">
                            <div className="text-3xl mb-2">{s.icon}</div>
                            <p className="text-2xl font-black text-gray-900 dark:text-white">{s.value}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{s.label}</p>
                        </Card>
                    ))}
                </div>

                {/* Charts Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <Card className="p-6">
                        <h3 className="font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                           <span className="w-2 h-6 bg-violet-500 rounded-full"></span> موجز التسجيلات (آخر 7 أيام)
                        </h3>
                        <div className="h-64 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={signupChart}>
                                    <defs>
                                        <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.1}/>
                                            <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickFormatter={(val) => val.split('-').slice(1).join('/')} />
                                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                                    <Area type="monotone" dataKey="count" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorCount)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>

                    <Card className="p-6">
                        <h3 className="font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                           <span className="w-2 h-6 bg-emerald-500 rounded-full"></span> حجم الحجوزات اليومي (JOD)
                        </h3>
                        <div className="h-64 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={revenueChart}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickFormatter={(val) => val.split('-').slice(1).join('/')} />
                                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                                    <Line type="stepAfter" dataKey="total" stroke="#10b981" strokeWidth={4} dot={{ r: 4, fill: '#10b981' }} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>
                </div>

                {/* Quick Action Links */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Link href={route('admin.users')} className="group">
                        <Card className="p-6 hover:border-violet-300 transition-all cursor-pointer">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-violet-50 dark:bg-violet-900/20 rounded-xl">👤</div>
                                <div>
                                    <h4 className="font-bold dark:text-white">المستخدمين</h4>
                                    <p className="text-xs text-gray-500">إدارة الصلاحيات والتوثيق</p>
                                </div>
                            </div>
                        </Card>
                    </Link>
                    <Link href={route('admin.trips')} className="group">
                        <Card className="p-6 hover:border-blue-300 transition-all cursor-pointer">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">🚗</div>
                                <div>
                                    <h4 className="font-bold dark:text-white">الرحلات</h4>
                                    <p className="text-xs text-gray-500">مراقبة الرحلات الحالية</p>
                                </div>
                            </div>
                        </Card>
                    </Link>
                    <Link href={route('admin.wallets')} className="group">
                        <Card className="p-6 hover:border-emerald-300 transition-all cursor-pointer">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl">💳</div>
                                <div>
                                    <h4 className="font-bold dark:text-white">المحفظة</h4>
                                    <p className="text-xs text-gray-500">تسوية حسابات السائقين</p>
                                </div>
                            </div>
                        </Card>
                    </Link>
                </div>

                {/* Recent Table */}
                <Card className="overflow-hidden">
                    <div className="p-6 border-b dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 flex justify-between items-center">
                        <h3 className="font-black text-gray-900 dark:text-white">آخر المنضمين للمنصة</h3>
                        <Link href={route('admin.users')} className="text-xs text-violet-600 font-bold hover:underline">عرض الكل ←</Link>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-right">
                            <thead className="text-xs font-bold text-gray-400 uppercase border-b dark:border-gray-700">
                                <tr>
                                    <th className="px-6 py-4">البيانات الشخصية</th>
                                    <th className="px-6 py-4">الدور</th>
                                    <th className="px-6 py-4">الحالة</th>
                                    <th className="px-6 py-4">تاريخ التسجيل</th>
                                    <th className="px-6 py-4">الإجراءات</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y dark:divide-gray-700">
                                {recentUsers.map(user => (
                                    <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <img src={user.avatar_url} className="w-10 h-10 rounded-xl object-cover" alt="" />
                                                <div>
                                                    <p className="font-bold text-gray-900 dark:text-white text-sm">{user.name}</p>
                                                    <p className="text-[10px] text-gray-400 font-mono tracking-tighter">{user.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <Badge variant={user.role === 'driver' ? 'violet' : 'blue'}>{user.role}</Badge>
                                        </td>
                                        <td className="px-6 py-4">
                                            <Badge variant={user.is_verified ? 'emerald' : 'amber'}>
                                                {user.is_verified ? 'Verified' : 'Pending'}
                                            </Badge>
                                        </td>
                                        <td className="px-6 py-4 text-[10px] text-gray-400">
                                            {user.created_at_human || new Date(user.created_at).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4">
                                            {!user.is_verified && (
                                                <button onClick={() => router.post(route('admin.users.verify', user.id))} className="bg-emerald-500 hover:bg-emerald-600 text-white text-[10px] font-black px-4 py-1.5 rounded-full transition shadow-sm">
                                                    توثيق الحساب
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}
