import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import Card from '@/Components/UI/Card';
import Badge from '@/Components/UI/Badge';

export default function Index({ stats, recentUsers }) {
    const statCards = [
        { label: 'إجمالي المستخدمين', value: stats.total_users, icon: '👥', color: 'violet' },
        { label: 'إجمالي الرحلات', value: stats.total_trips, icon: '🗺️', color: 'blue' },
        { label: 'رحلات نشطة', value: stats.active_trips, icon: '✅', color: 'emerald' },
        { label: 'إجمالي الحجوزات', value: stats.total_bookings, icon: '🎫', color: 'amber' },
        { label: 'بانتظار التوثيق', value: stats.pending_verifications, icon: '⏳', color: 'rose' },
    ];

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-bold text-gray-800 dark:text-gray-200">لوحة الإدارة</h2>}>
            <Head title="لوحة الإدارة" />

            <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                    {statCards.map((s) => (
                        <Card key={s.label} className="text-center py-6 hover:shadow-md transition">
                            <div className="text-3xl mb-2">{s.icon}</div>
                            <p className="text-3xl font-black text-gray-900 dark:text-white">{s.value}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{s.label}</p>
                        </Card>
                    ))}
                </div>

                {/* Quick Nav */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Link href={route('admin.users')} className="group block">
                        <Card className="p-6 group-hover:border-violet-300 group-hover:shadow-lg transitions-all">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-violet-50 dark:bg-violet-900/20 rounded-xl flex items-center justify-center text-2xl">👥</div>
                                <div>
                                    <h3 className="font-black text-gray-900 dark:text-white">إدارة المستخدمين</h3>
                                    <p className="text-xs text-gray-500">مراجعة وتوثيق الحسابات</p>
                                </div>
                                <span className="mr-auto text-gray-400">←</span>
                            </div>
                        </Card>
                    </Link>
                    <Link href={route('admin.trips')} className="group block">
                        <Card className="p-6 group-hover:border-blue-300 group-hover:shadow-lg transition-all">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/20 rounded-xl flex items-center justify-center text-2xl">🗺️</div>
                                <div>
                                    <h3 className="font-black text-gray-900 dark:text-white">إدارة الرحلات</h3>
                                    <p className="text-xs text-gray-500">مراقبة وإدارة الرحلات</p>
                                </div>
                                <span className="mr-auto text-gray-400">←</span>
                            </div>
                        </Card>
                    </Link>
                    <Link href={route('admin.wallets')} className="group block">
                        <Card className="p-6 group-hover:border-emerald-300 group-hover:shadow-lg transition-all">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl flex items-center justify-center text-2xl">💰</div>
                                <div>
                                    <h3 className="font-black text-gray-900 dark:text-white">إدارة الحسابات والعمولات</h3>
                                    <p className="text-xs text-gray-500">مراقبة وتسوية ديون السائقين</p>
                                </div>
                                <span className="mr-auto text-gray-400">←</span>
                            </div>
                        </Card>
                    </Link>
                </div>

                {/* Recent Users */}
                <Card className="overflow-hidden">
                    <div className="p-6 border-b dark:border-gray-700">
                        <h3 className="font-black text-gray-900 dark:text-white">آخر المستخدمين المسجلين</h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-right">
                            <thead className="bg-gray-50 dark:bg-gray-900/50">
                                <tr className="text-xs font-bold text-gray-500 uppercase">
                                    <th className="px-6 py-3">المستخدم</th>
                                    <th className="px-6 py-3">الدور</th>
                                    <th className="px-6 py-3">الحالة</th>
                                    <th className="px-6 py-3">تاريخ التسجيل</th>
                                    <th className="px-6 py-3">إجراء</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y dark:divide-gray-700">
                                {recentUsers.map(user => (
                                    <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <img src={user.avatar_url} className="w-9 h-9 rounded-xl object-cover" alt={user.name} />
                                                <div>
                                                    <p className="font-bold text-gray-900 dark:text-white text-sm">{user.name}</p>
                                                    <p className="text-xs text-gray-500">{user.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <Badge variant={user.role === 'driver' ? 'violet' : user.role === 'both' ? 'emerald' : 'blue'}>
                                                {user.role}
                                            </Badge>
                                        </td>
                                        <td className="px-6 py-4">
                                            <Badge variant={user.is_verified ? 'emerald' : 'amber'}>
                                                {user.is_verified ? '✓ موثّق' : '⏳ قيد المراجعة'}
                                            </Badge>
                                        </td>
                                        <td className="px-6 py-4 text-xs text-gray-500">
                                            {new Date(user.created_at).toLocaleDateString('ar-JO')}
                                        </td>
                                        <td className="px-6 py-4">
                                            {!user.is_verified && (
                                                <button
                                                    onClick={() => router.post(route('admin.users.verify', user.id))}
                                                    className="text-xs bg-emerald-500 text-white px-3 py-1 rounded-lg font-bold hover:bg-emerald-600 transition"
                                                >
                                                    توثيق
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="p-4 border-t dark:border-gray-700">
                        <Link href={route('admin.users')} className="text-violet-600 text-sm font-bold hover:underline">عرض جميع المستخدمين ←</Link>
                    </div>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}
