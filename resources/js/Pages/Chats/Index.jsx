import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

export default function Index({ chats }) {
    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">الرسائل</h2>}>
            <Head title="الرسائل" />

            <div className="max-w-4xl mx-auto px-4 py-10">
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border dark:border-gray-700 overflow-hidden">
                    <div className="p-6 border-b dark:border-gray-700">
                        <h1 className="text-2xl font-black text-gray-900 dark:text-white">محادثات الرحلات</h1>
                        <p className="text-sm text-gray-500 mt-1">تواصل مع السائقين والركاب في رحلاتك النشطة</p>
                    </div>

                    <div className="divide-y dark:divide-gray-700">
                        {chats.length > 0 ? chats.map((chat) => (
                            <Link 
                                key={chat.id} 
                                href={route('trips.show', chat.id)}
                                className="flex items-center gap-4 p-5 hover:bg-gray-50 dark:hover:bg-gray-900/50 transition relative group"
                            >
                                {/* Driver Avatar / Icon */}
                                <div className="relative flex-shrink-0">
                                    <div className="w-14 h-14 rounded-2xl bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center text-2xl group-hover:scale-105 transition-transform">
                                        🚗
                                    </div>
                                    {chat.unread_count > 0 && (
                                        <span className="absolute -top-1 -right-1 w-5 h-5 bg-indigo-500 text-white text-[10px] font-black rounded-full flex items-center justify-center border-2 border-white dark:border-gray-800">
                                            {chat.unread_count}
                                        </span>
                                    )}
                                </div>

                                {/* Chat Details */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-baseline mb-1">
                                        <h3 className="font-extrabold text-gray-900 dark:text-white truncate pr-2">
                                            {chat.from_name} ← {chat.to_name}
                                        </h3>
                                        <span className="text-[10px] text-gray-400 font-medium whitespace-nowrap">
                                            {chat.latestMessage?.time_formatted || new Date(chat.latestMessage?.created_at).toLocaleTimeString('ar-JO', {hour:'2-digit', minute:'2-digit'})}
                                        </span>
                                    </div>
                                    
                                    <div className="flex items-center gap-2">
                                        <p className={`text-sm truncate flex-1 ${chat.unread_count > 0 ? 'text-gray-900 dark:text-white font-bold' : 'text-gray-500 dark:text-gray-400 font-medium'}`}>
                                            <span className="text-violet-500 text-xs font-black ml-1">{chat.latestMessage?.sender?.name}:</span>
                                            {chat.latestMessage?.body}
                                        </p>
                                    </div>
                                </div>

                                {/* Status Icon */}
                                <div className="flex-shrink-0 text-gray-300 group-hover:text-violet-500 transition">
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                    </svg>
                                </div>
                            </Link>
                        )) : (
                            <div className="py-20 text-center">
                                <div className="text-6xl mb-4 opacity-20 text-gray-400">💬</div>
                                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">لا توجد محادثات نشطة</h3>
                                <p className="text-gray-500">احجز رحلتك القادمة للبدء في التواصل</p>
                                <Link 
                                    href={route('trips.index')} 
                                    className="mt-6 inline-flex items-center px-6 py-3 bg-violet-600 text-white rounded-xl font-bold hover:bg-violet-700 transition"
                                >
                                    ابحث عن رحلة
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
