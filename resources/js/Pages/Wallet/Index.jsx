import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, usePage } from '@inertiajs/react';

export default function WalletIndex() {
    const { wallet, transactions } = usePage().props;

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-black leading-tight text-gray-800 dark:text-gray-200">محفظتي المالية 💰</h2>}>
            <Head title="محفظتي" />

            <div className="py-12">
                <div className="mx-auto max-w-4xl sm:px-6 lg:px-8 space-y-6">
                    
                    {/* Wallet Balance Card */}
                    <div className="bg-gradient-to-r from-violet-600 to-indigo-700 rounded-3xl p-8 text-white shadow-lg relative overflow-hidden">
                        <div className="absolute -right-6 -top-6 text-9xl opacity-10">💰</div>
                        <h3 className="text-violet-100 font-bold mb-2">الرصيد الحالي</h3>
                        <div className="flex items-end gap-3" dir="ltr">
                            <span className="text-5xl font-black">
                                {Number(wallet.balance).toFixed(2)}
                            </span>
                            <span className="text-xl text-violet-200 mb-1 font-bold">JOD</span>
                        </div>
                        {Number(wallet.balance) < 0 && (
                            <div className="mt-4 bg-rose-500/20 text-rose-100 px-4 py-2 rounded-xl text-sm font-bold border border-rose-500/30">
                                ⚠️ رصيدك بالسالب! يرجى تسديد العمولات المستحقة للمنصة لتجنب إيقاف حسابك.
                            </div>
                        )}
                    </div>

                    {/* Transactions List */}
                    <div className="bg-white dark:bg-gray-800 shadow-sm rounded-3xl p-6">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-6">سجل الحركات</h3>

                        {transactions.data.length === 0 ? (
                            <div className="text-center py-8 text-gray-500 bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-dashed border-gray-200 dark:border-gray-700">
                                لا توجد حركات مالية حتى الآن في محفظتك.
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {transactions.data.map(txn => (
                                    <div key={txn.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-2xl hover:bg-gray-100 dark:hover:bg-gray-700 transition">
                                        <div className="flex items-center gap-4">
                                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl shadow-inner ${
                                                txn.type === 'credit' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400' : 'bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400'
                                            }`}>
                                                {txn.type === 'credit' ? '⬇️' : '⬆️'}
                                            </div>
                                            <div>
                                                <p className="font-bold text-gray-800 dark:text-gray-200 text-sm">{txn.description || (txn.type === 'credit' ? 'إيداع' : 'خصم عمولة')}</p>
                                                <p className="text-xs text-gray-500 mt-0.5">{new Date(txn.created_at).toLocaleString('ar-EG')}</p>
                                            </div>
                                        </div>
                                        <div className="text-left" dir="ltr">
                                            <p className={`font-black text-lg ${txn.type === 'credit' ? 'text-emerald-500' : 'text-rose-500'}`}>
                                                {txn.type === 'credit' ? '+' : '-'}{Number(txn.amount).toFixed(2)}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {transactions.links && transactions.links.length > 3 && (
                            <div className="mt-6 flex justify-center pb-2">
                                {/* Pagination - standard inertia pagination link maps component can be added here if needed */}
                            </div>
                        )}
                    </div>

                </div>
            </div>
        </AuthenticatedLayout>
    );
}
