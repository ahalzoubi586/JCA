import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

export default function AdminWallets({ users, filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [debtOnly, setDebtOnly] = useState(filters.debt_only === '1' || filters.debt_only === true);

    const [depositModal, setDepositModal] = useState({ show: false, user: null, amount: '' });

    const handleSearch = (e) => {
        e.preventDefault();
        router.get(route('admin.wallets'), { search, debt_only: debtOnly ? '1' : '0' }, { preserveState: true });
    };

    const submitDeposit = (e) => {
        e.preventDefault();
        router.post(route('admin.wallets.deposit', depositModal.user.id), { amount: depositModal.amount }, {
            onSuccess: () => setDepositModal({ show: false, user: null, amount: '' }),
            preserveScroll: true
        });
    };

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-bold leading-tight text-gray-800 dark:text-gray-200">المالية والحسابات (الإدارة)</h2>}>
            <Head title="مستحقات المنصة" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-6">

                    {/* Stats & Search */}
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-sm space-y-4">
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
                                <input
                                    type="text"
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                    placeholder="ابحث عن سائق..."
                                    className="rounded-xl border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:border-violet-500 focus:ring-violet-500 text-sm w-full sm:w-64"
                                />
                                <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-700 dark:text-gray-300">
                                    <input
                                        type="checkbox"
                                        checked={debtOnly}
                                        onChange={e => setDebtOnly(e.target.checked)}
                                        className="rounded border-gray-300 text-violet-600 shadow-sm focus:ring-violet-500"
                                    />
                                    المتعثرين فقط (رصيد سالب)
                                </label>
                                <button type="submit" className="bg-violet-600 hover:bg-violet-700 text-white px-4 py-2 rounded-xl text-sm font-bold w-full sm:w-auto shadow-md">
                                    بحث والتصفية
                                </button>
                            </form>
                            <div className="bg-rose-500/10 border border-rose-500/30 px-4 py-2 rounded-xl text-rose-600 dark:text-rose-400 font-bold text-sm text-center">
                                الأرصدة السالبة تمثل مديونية على السائق لصالح المنصة 📉
                            </div>
                        </div>
                    </div>

                    {/* Users List */}
                    <div className="bg-white dark:bg-gray-800 shadow-sm rounded-3xl overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-right text-sm">
                                <thead className="bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                                    <tr>
                                        <th className="px-6 py-4 font-bold">المستخدم</th>
                                        <th className="px-6 py-4 font-bold text-center">الرصيد الحالي</th>
                                        <th className="px-6 py-4 font-bold text-center">حالة الحساب</th>
                                        <th className="px-6 py-4 font-bold text-center">الإجراءات</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                    {users.data.map(user => {
                                        const balance = Number(user.wallet?.balance || 0);
                                        const isDebt = balance < 0;

                                        return (
                                            <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <img src={user.avatar_url || `https://ui-avatars.com/api/?name=${user.name}`} className="w-10 h-10 rounded-xl" alt="" />
                                                        <div>
                                                            <p className="font-bold text-gray-900 dark:text-white">{user.name}</p>
                                                            <p className="text-xs text-gray-500">{user.phone} | {user.email}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <span className={`font-black text-lg ${isDebt ? 'text-rose-500' : 'text-emerald-500'}`} dir="ltr">
                                                        {balance.toFixed(2)} JOD
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    {isDebt ? (
                                                        <span className="bg-rose-500/10 text-rose-600 px-3 py-1 rounded-full text-xs font-bold border border-rose-500/20">متعثر الدفع</span>
                                                    ) : (
                                                        <span className="bg-emerald-500/10 text-emerald-600 px-3 py-1 rounded-full text-xs font-bold border border-emerald-500/20">سليم 100%</span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <button
                                                        onClick={() => setDepositModal({ show: true, user, amount: isDebt ? Math.abs(balance).toFixed(2) : '' })}
                                                        className="bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 px-4 py-2 rounded-xl text-xs font-bold transition shadow-sm border border-gray-300 dark:border-gray-600"
                                                    >
                                                        تسوية الحساب (تصفير)
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                    {users.data.length === 0 && (
                                        <tr>
                                            <td colSpan="4" className="text-center py-12 text-gray-500">لا يوجد بيانات لمطابقة بحثك</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                        {/* Pagination Links if exist */}
                    </div>

                </div>
            </div>

            {/* Deposit Modal */}
            {depositModal.show && depositModal.user && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 w-full max-w-sm shadow-2xl animate-scale-in">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">إيداع / تصفية حساب</h3>
                        <p className="text-sm text-gray-500 mb-6">أنت على وشك استلام كاش من السائق: <strong className="text-violet-600">{depositModal.user.name}</strong> لإقفال المديونية.</p>

                        <form onSubmit={submitDeposit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">المبلغ المستلم (JOD)</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    required
                                    value={depositModal.amount}
                                    onChange={e => setDepositModal({ ...depositModal, amount: e.target.value })}
                                    className="w-full rounded-xl border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 font-bold focus:border-violet-500 focus:ring-violet-500"
                                />
                            </div>
                            
                            <div className="flex gap-2 pt-2">
                                <button type="submit" className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white py-2 rounded-xl font-bold shadow transition">
                                    تأكيد الاستلام ✅
                                </button>
                                <button type="button" onClick={() => setDepositModal({ show: false, user: null, amount: '' })} className="bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-4 rounded-xl font-bold transition">
                                    إلغاء
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
