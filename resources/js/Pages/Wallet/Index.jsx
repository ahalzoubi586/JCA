import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import Card from '@/Components/UI/Card';
import Badge from '@/Components/UI/Badge';

export default function Index({ wallet, transactions }) {
    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-black text-gray-800 dark:text-gray-200">💎 محفظتي المالية</h2>}>
            <Head title="محفظة واصلني" />

            <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
                {/* Balance Card Section */}
                <div className="bg-gradient-to-br from-violet-600 via-violet-700 to-indigo-900 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-32 -mt-32 group-hover:bg-white/20 transition-all duration-700"></div>
                    <div className="absolute bottom-0 left-0 w-48 h-48 bg-indigo-500/10 rounded-full blur-2xl -ml-24 -mb-24"></div>
                    
                    <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
                        <div className="space-y-2">
                            <p className="text-violet-100/80 font-bold tracking-widest uppercase text-sm">الرصيد المتاح حالياً</p>
                            <h3 className="text-6xl font-black tracking-tighter">
                                {wallet.balance} <span className="text-2xl font-medium text-violet-200">د.أ</span>
                            </h3>
                        </div>
                        
                        <div className="flex flex-col sm:flex-row gap-4">
                            <button className="px-8 py-4 bg-white text-violet-700 font-black rounded-2xl shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2">
                                <span className="text-xl">➕</span> شحن الرصيد
                            </button>
                            <button className="px-8 py-4 bg-violet-500/30 backdrop-blur-md border border-white/20 text-white font-black rounded-2xl hover:bg-violet-500/50 transition-all flex items-center justify-center gap-2">
                                <span className="text-xl">💸</span> سحب الأموال
                            </button>
                        </div>
                    </div>

                    <div className="mt-10 pt-8 border-t border-white/10 flex flex-wrap gap-12">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-emerald-500/20 rounded-xl flex items-center justify-center">📈</div>
                            <div>
                                <p className="text-[10px] text-violet-200 font-bold">إجمالي الأرباح (كسائق)</p>
                                <p className="text-lg font-black">+42.50 د.أ</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-rose-500/20 rounded-xl flex items-center justify-center">📉</div>
                            <div>
                                <p className="text-[10px] text-violet-200 font-bold">إجمالي المدفوعات (كراكب)</p>
                                <p className="text-lg font-black">-18.00 د.أ</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Secure Trust Info */}
                <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/30 rounded-3xl p-6 flex items-start gap-4">
                    <span className="text-3xl">🛡️</span>
                    <div>
                        <h4 className="font-black text-amber-800 dark:text-amber-400">نظام الأمان المالي (Escrow)</h4>
                        <p className="text-sm text-amber-700/80 dark:text-amber-500/70 mt-1 font-medium leading-relaxed">
                            جميع مدفوعاتك محجوزة بأمان لدى المنصة. لا يتم تحويل المال للسائق إلا بعد تأكيد صعودك للسيارة عبر QR Code. في حال إلغاء الرحلة من قبل السائق، يتم إرجاع المبلغ لمحفظتك فوراً.
                        </p>
                    </div>
                </div>

                {/* Transactions Section */}
                <div className="space-y-6">
                    <div className="flex items-center justify-between">
                        <h4 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-3">
                            <span className="w-2 h-8 bg-violet-600 rounded-full"></span>
                            سجل العمليات
                        </h4>
                    </div>

                    <div className="bg-white dark:bg-gray-800 rounded-[2.5rem] shadow-xl shadow-gray-200/50 dark:shadow-none border border-gray-100 dark:border-gray-700 overflow-hidden">
                        {transactions.data.length > 0 ? (
                            <div className="divide-y dark:divide-gray-700">
                                {transactions.data.map((tx) => (
                                    <div key={tx.id} className="p-6 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors flex items-center justify-between gap-4">
                                        <div className="flex items-center gap-4">
                                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl shadow-sm border ${
                                                tx.type === 'credit' 
                                                    ? 'bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-900/20 dark:border-emerald-800' 
                                                    : 'bg-rose-50 text-rose-600 border-rose-100 dark:bg-rose-900/20 dark:border-rose-800'
                                            }`}>
                                                {tx.type === 'credit' ? '📥' : '📤'}
                                            </div>
                                            <div>
                                                <p className="font-black text-gray-900 dark:text-white leading-tight">{tx.description}</p>
                                                <p className="text-xs text-gray-400 font-bold mt-1 uppercase tracking-tighter">
                                                    {new Date(tx.created_at).toLocaleDateString('ar-JO', { dateStyle: 'long' })} • {new Date(tx.created_at).toLocaleTimeString('ar-JO', { timeStyle: 'short' })}
                                                </p>
                                            </div>
                                        </div>
                                        
                                        <div className="text-right">
                                            <p className={`text-xl font-black ${tx.type === 'credit' ? 'text-emerald-600' : 'text-rose-600'}`}>
                                                {tx.type === 'credit' ? '+' : '-'}{tx.amount} د.أ
                                            </p>
                                            <p className="text-[10px] text-gray-400 font-black mt-0.5">الرصيد بعد: {tx.balance_after} د.أ</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="py-20 text-center space-y-4">
                                <span className="text-6xl block grayscale opacity-30">💸</span>
                                <p className="text-gray-400 font-bold text-lg italic">لا توجد عمليات مالية مسجلة بعد.</p>
                            </div>
                        )}
                    </div>

                    {/* Simple Pagination Simulation Info */}
                    {transactions.data.length > 0 && (
                        <div className="flex justify-center pt-4">
                            <p className="text-gray-400 text-xs font-bold italic">يتم عرض أحدث {transactions.data.length} عمليات في صفحة واحدة.</p>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
