import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import Card from '@/Components/UI/Card';
import Badge from '@/Components/UI/Badge';
import { useState } from 'react';

export default function Users({ users, filters }) {
    const { data, setData, get } = useForm({
        search: filters.search || '',
        role: filters.role || '',
        verified: filters.verified ?? '',
    });

    const search = (e) => {
        e.preventDefault();
        get(route('admin.users'), { preserveState: true });
    };

    return (
        <AuthenticatedLayout header={
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-800 dark:text-gray-200">إدارة المستخدمين</h2>
                <Link href={route('admin.index')} className="text-violet-600 text-sm hover:underline">← لوحة الإدارة</Link>
            </div>
        }>
            <Head title="إدارة المستخدمين - Admin" />

            <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
                {/* Filters */}
                <Card className="p-4">
                    <form onSubmit={search} className="flex flex-wrap gap-3 items-end">
                        <div className="flex-1 min-w-[200px]">
                            <label className="block text-xs font-bold text-gray-500 mb-1">بحث</label>
                            <input type="text" value={data.search} onChange={e => setData('search', e.target.value)}
                                placeholder="اسم أو بريد..." className="w-full rounded-xl border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white text-sm focus:ring-violet-500" />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-500 mb-1">الدور</label>
                            <select value={data.role} onChange={e => setData('role', e.target.value)}
                                className="rounded-xl border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white text-sm focus:ring-violet-500">
                                <option value="">الكل</option>
                                <option value="driver">سائق</option>
                                <option value="passenger">راكب</option>
                                <option value="both">كلاهما</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-500 mb-1">التوثيق</label>
                            <select value={data.verified} onChange={e => setData('verified', e.target.value)}
                                className="rounded-xl border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white text-sm focus:ring-violet-500">
                                <option value="">الكل</option>
                                <option value="1">موثّق</option>
                                <option value="0">غير موثّق</option>
                            </select>
                        </div>
                        <button type="submit" className="bg-violet-600 text-white px-5 py-2 rounded-xl font-bold text-sm hover:bg-violet-700 transition">بحث</button>
                        <Link href={route('admin.users')} className="px-5 py-2 rounded-xl border text-sm font-bold dark:border-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition">إعادة تعيين</Link>
                    </form>
                </Card>

                {/* Users Table */}
                <Card className="overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-right text-sm">
                            <thead className="bg-gray-50 dark:bg-gray-900/50 text-xs font-bold text-gray-500 uppercase border-b dark:border-gray-700">
                                <tr>
                                    <th className="px-6 py-3">المستخدم</th>
                                    <th className="px-6 py-3">الهاتف</th>
                                    <th className="px-6 py-3">الدور</th>
                                    <th className="px-6 py-3">الجنس</th>
                                    <th className="px-6 py-3">الحالة</th>
                                    <th className="px-6 py-3">التقييم</th>
                                    <th className="px-6 py-3">إجراء</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y dark:divide-gray-700">
                                {users.data.map(user => (
                                    <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <img src={user.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=6366f1&color=fff`}
                                                    className="w-9 h-9 rounded-xl object-cover" alt={user.name} />
                                                <div>
                                                    <p className="font-bold text-gray-900 dark:text-white">{user.name}</p>
                                                    <p className="text-xs text-gray-400">{user.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-gray-600 dark:text-gray-400">{user.phone || '—'}</td>
                                        <td className="px-6 py-4">
                                            <Badge variant={user.role === 'driver' ? 'violet' : user.role === 'both' ? 'emerald' : 'blue'}>{user.role}</Badge>
                                        </td>
                                        <td className="px-6 py-4 text-gray-600 dark:text-gray-400">{user.gender === 'male' ? '👨' : '👩'} {user.gender}</td>
                                        <td className="px-6 py-4">
                                            <Badge variant={user.is_verified ? 'emerald' : 'amber'}>
                                                {user.is_verified ? '✓ موثّق' : '⏳ بانتظار'}
                                            </Badge>
                                        </td>
                                        <td className="px-6 py-4">
                                            {user.rating_avg > 0 ? (
                                                <span className="text-amber-500 font-bold">★ {user.rating_avg}</span>
                                            ) : '—'}
                                        </td>
                                        <td className="px-6 py-4">
                                            {!user.is_verified && (
                                                <button onClick={() => router.post(route('admin.users.verify', user.id))}
                                                    className="text-xs bg-emerald-500 text-white px-3 py-1.5 rounded-lg font-bold hover:bg-emerald-600 transition">
                                                    توثيق
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {users.last_page > 1 && (
                        <div className="p-4 border-t dark:border-gray-700 flex justify-center gap-1">
                            {users.links.map((link, i) => (
                                <Link key={i} href={link.url || '#'}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                    className={`px-3 py-1.5 text-xs rounded-lg border transition ${link.active ? 'bg-violet-600 text-white border-violet-600' : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 dark:border-gray-700 hover:bg-gray-50'} ${!link.url ? 'opacity-40 cursor-not-allowed' : ''}`} />
                            ))}
                        </div>
                    )}
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}
