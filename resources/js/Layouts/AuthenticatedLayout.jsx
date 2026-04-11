import ApplicationLogo from '@/Components/ApplicationLogo';
import Dropdown from '@/Components/Dropdown';
import NavLink from '@/Components/NavLink';
import ResponsiveNavLink from '@/Components/ResponsiveNavLink';
import ThemeToggle from '@/Components/ThemeToggle';
import { Link, usePage } from '@inertiajs/react';
import { useState, useEffect, useCallback } from 'react';

export default function AuthenticatedLayout({ header, children }) {
    const { user } = usePage().props.auth;
    const { flash } = usePage().props;

    const [showingNavigationDropdown, setShowingNavigationDropdown] = useState(false);
    const [flashMsg, setFlashMsg] = useState(null);
    const [unreadCount, setUnreadCount] = useState(user?.unread_notifications || 0);
    const [unreadMessages, setUnreadMessages] = useState(user?.unread_messages || 0);
    const [liveToast, setLiveToast] = useState(null);

    // Sync unreadCount if user changes
    useEffect(() => {
        if (user) {
            setUnreadCount(user.unread_notifications || 0);
            setUnreadMessages(user.unread_messages || 0);
        }
    }, [user?.unread_notifications, user?.unread_messages]);

    // Flash message handling
    useEffect(() => {
        const type = flash?.success ? 'success' : flash?.error ? 'error' : flash?.warning ? 'warning' : flash?.info ? 'info' : null;
        setFlashMsg(type ? { type, text: flash[type] } : null);
    }, [flash]);

    useEffect(() => {
        if (!flashMsg) return;
        const timer = setTimeout(() => setFlashMsg(null), 5000);
        return () => clearTimeout(timer);
    }, [flashMsg]);

    // 🔴 Real-time: Listen for new notifications via Reverb WebSocket
    useEffect(() => {
        if (!user || !window.Echo) return;

        const channel = window.Echo.private(`notifications.${user.id}`);
        channel.listen('.new-notification', (e) => {
            setUnreadCount(c => c + 1);
            setLiveToast({
                emoji: e.type === 'new_booking' ? '🎫' : 
                       e.type === 'booking_confirmed' ? '✅' : 
                       e.type === 'booking_cancelled' ? '❌' : 
                       e.type === 'boarding_confirmed' ? '🚗' : 
                       e.type === 'payment_uploaded' ? '💳' : '🔔',
                text: e.type === 'new_booking'
                    ? `حجز جديد من ${e.data?.passenger_name}`
                    : e.type === 'booking_confirmed'
                    ? 'تم تأكيد حجزك! ✅'
                    : e.type === 'booking_cancelled'
                    ? (e.data?.by === 'passenger' ? 'قام راكب بإلغاء حجزه في رحلتك' : 'للأسف، قام السائق بإلغاء حجزك')
                    : e.type === 'boarding_confirmed'
                    ? `تم تأكيد ركوب ${e.data?.passenger_name} وتحصيل المبلغ`
                    : e.type === 'payment_uploaded'
                    ? `قام ${e.data?.passenger_name} برفع إثبات الدفع`
                    : 'لديك إشعار جديد 🔔',
                href: route('notifications.index')
            });
            setTimeout(() => setLiveToast(null), 5000);
        });

        channel.listen('.new-message', (e) => {
            // Check if user is already on the trip page
            const currentPath = window.location.pathname;
            const tripPath = `/trips/${e.trip_id}`;
            const isCurrentlyInThisChat = currentPath === tripPath || currentPath.endsWith(tripPath);

            if (!isCurrentlyInThisChat) {
                setUnreadMessages(c => c + 1);
                setLiveToast({
                    emoji: '💬',
                    text: `رسالة جديدة من ${e.sender_name} (${e.trip_name})`,
                    href: route('trips.show', e.trip_id)
                });
                setTimeout(() => setLiveToast(null), 6000);
            }
        });

        return () => {
            window.Echo.leaveChannel(`private-notifications.${user.id}`);
        };
    }, [user?.id]);

    const notifColorMap = {
        success: 'bg-emerald-500',
        error: 'bg-rose-500',
        warning: 'bg-amber-500',
        info: 'bg-blue-500',
    };

    return (
        <div className="min-h-screen bg-gray-100 dark:bg-gray-900 transition-colors duration-200">

            {/* Flash message toast */}
            {flashMsg && (
                <div className={`fixed top-4 right-4 z-50 px-6 py-3 rounded-xl shadow-lg font-bold text-white animate-bounce-in ${notifColorMap[flashMsg.type] || 'bg-blue-500'}`}>
                    {flashMsg.type === 'success' ? '✅ ' : flashMsg.type === 'error' ? '❌ ' : ''}
                    {flashMsg.text}
                </div>
            )}

            {/* Live WebSocket notification toast */}
            {liveToast && (
                <div className="fixed top-16 right-4 z-50 flex items-center gap-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-xl rounded-2xl px-5 py-4 max-w-sm animate-slide-in">
                    <span className="text-2xl">{liveToast.emoji}</span>
                    <div>
                        <p className="font-bold text-sm text-gray-900 dark:text-white leading-tight">{liveToast.text}</p>
                        <Link href={liveToast.href} className="text-xs text-violet-600 hover:underline font-black mt-1 inline-block">🔗 عرض التفاصيل</Link>
                    </div>
                    <button onClick={() => setLiveToast(null)} className="mr-auto text-gray-400 hover:text-gray-600">✕</button>
                </div>
            )}

            <nav className="border-b border-gray-100 bg-white dark:bg-gray-800 dark:border-gray-700 sticky top-0 z-40">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex h-16 justify-between">
                        <div className="flex">
                            <div className="flex shrink-0 items-center">
                                <Link href="/" className="flex items-center gap-2">
                                    <span className="text-2xl">🚗</span>
                                    <span className="font-black text-violet-600 dark:text-violet-400 text-lg">وصّلني</span>
                                </Link>
                            </div>

                            <div className="hidden space-x-8 rtl:space-x-reverse sm:-my-px sm:ms-10 sm:flex">
                                <NavLink href={route('dashboard')} active={route().current('dashboard')}>الرئيسية</NavLink>
                                <NavLink href={route('trips.index')} active={route().current('trips.*')}>الرحلات</NavLink>
                                <NavLink href={route('my-bookings')} active={route().current('my-bookings')}>حجوزاتي</NavLink>
                                {user.is_driver && (
                                    <NavLink href={route('my-trips')} active={route().current('my-trips')}>رحلاتي</NavLink>
                                )}
                                {user.is_driver && (
                                    <NavLink href={route('vehicles.index')} active={route().current('vehicles.*')}>مركباتي</NavLink>
                                )}
                                {user.roles?.includes('admin') && (
                                    <NavLink href={route('admin.index')} active={route().current('admin.*')}>الإدارة</NavLink>
                                )}
                                {(user.roles?.includes('tracker') || user.roles?.includes('admin')) && (
                                    <NavLink href={route('tracker.index')} active={route().current('tracker.*')}>📍 المراقب</NavLink>
                                )}
                            </div>
                        </div>

                        <div className="hidden sm:ms-6 sm:flex sm:items-center gap-2">
                            <ThemeToggle />
                            
                            {/* Messages icon with live badge */}
                            <Link
                                href={route('chats.index')}
                                className="relative p-2 rounded-full text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                </svg>
                                {unreadMessages > 0 && (
                                    <span className="absolute -top-0.5 -right-0.5 bg-indigo-500 text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center animate-pulse">
                                        {unreadMessages > 9 ? '9+' : unreadMessages}
                                    </span>
                                )}
                            </Link>

                            {/* Notification bell with live badge */}
                            <Link
                                href={route('notifications.index')}
                                onClick={() => setUnreadCount(0)}
                                className="relative p-2 rounded-full text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                                </svg>
                                {unreadCount > 0 && (
                                    <span className="absolute -top-0.5 -right-0.5 bg-rose-500 text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center animate-pulse">
                                        {unreadCount > 9 ? '9+' : unreadCount}
                                    </span>
                                )}
                            </Link>

                            <div className="relative ms-3">
                                <Dropdown>
                                    <Dropdown.Trigger>
                                        <span className="inline-flex rounded-md">
                                            <button type="button" className="inline-flex items-center gap-2 rounded-xl border border-transparent bg-white dark:bg-gray-800 px-3 py-2 text-sm font-medium leading-4 text-gray-700 dark:text-gray-200 transition hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none">
                                                <img
                                                    src={user.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=6366f1&color=fff`}
                                                    className="w-7 h-7 rounded-lg object-cover"
                                                    alt={user.name}
                                                />
                                                <span className="max-w-[100px] truncate">{user.name}</span>
                                                <svg className="h-4 w-4 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                                                </svg>
                                            </button>
                                        </span>
                                    </Dropdown.Trigger>

                                    <Dropdown.Content>
                                        <Dropdown.Link href={route('profile.edit')}>👤 حسابي</Dropdown.Link>
                                        {!user.is_verified && (
                                            <Dropdown.Link href={route('verify-id')}>🪪 توثيق الهوية</Dropdown.Link>
                                        )}
                                        <Dropdown.Link href={route('notifications.index')}>
                                            🔔 التنبيهات {unreadCount > 0 && <span className="bg-rose-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full mr-1">{unreadCount}</span>}
                                        </Dropdown.Link>
                                        <Dropdown.Link href={route('chats.index')}>
                                            💬 الرسائل {unreadMessages > 0 && <span className="bg-indigo-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full mr-1">{unreadMessages}</span>}
                                        </Dropdown.Link>
                                        <Dropdown.Link href={route('logout')} method="post" as="button">🚪 خروج</Dropdown.Link>
                                    </Dropdown.Content>
                                </Dropdown>
                            </div>
                        </div>

                        {/* Mobile menu button */}
                        <div className="-me-2 flex items-center sm:hidden gap-1">
                            <ThemeToggle />
                            <Link href={route('chats.index')} className="relative p-2 text-gray-500">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                </svg>
                                {unreadMessages > 0 && (
                                    <span className="absolute top-0.5 right-0.5 bg-indigo-500 text-white text-[9px] font-black w-3.5 h-3.5 rounded-full flex items-center justify-center">{unreadMessages}</span>
                                )}
                            </Link>
                            <Link href={route('notifications.index')} className="relative p-2 text-gray-500">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                                </svg>
                                {unreadCount > 0 && (
                                    <span className="absolute top-0.5 right-0.5 bg-rose-500 text-white text-[9px] font-black w-3.5 h-3.5 rounded-full flex items-center justify-center">{unreadCount}</span>
                                )}
                            </Link>
                            <button
                                onClick={() => setShowingNavigationDropdown(prev => !prev)}
                                className="inline-flex items-center justify-center rounded-md p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-500 dark:hover:bg-gray-700 dark:hover:text-gray-300 focus:outline-none"
                            >
                                <svg className="h-6 w-6" stroke="currentColor" fill="none" viewBox="0 0 24 24">
                                    <path className={!showingNavigationDropdown ? 'inline-flex' : 'hidden'} strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                                    <path className={showingNavigationDropdown ? 'inline-flex' : 'hidden'} strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile menu */}
                <div className={(showingNavigationDropdown ? 'block' : 'hidden') + ' sm:hidden'}>
                    <div className="space-y-1 pb-3 pt-2">
                        <ResponsiveNavLink href={route('dashboard')} active={route().current('dashboard')}>الرئيسية</ResponsiveNavLink>
                        <ResponsiveNavLink href={route('trips.index')} active={route().current('trips.*')}>الرحلات</ResponsiveNavLink>
                        <ResponsiveNavLink href={route('my-bookings')} active={route().current('my-bookings')}>حجوزاتي</ResponsiveNavLink>
                        {user.is_driver && (
                            <ResponsiveNavLink href={route('my-trips')} active={route().current('my-trips')}>رحلاتي</ResponsiveNavLink>
                        )}
                        <ResponsiveNavLink href={route('wallet.index')} active={route().current('wallet.*')}>محفظتي</ResponsiveNavLink>
                        {user.is_driver && (
                            <ResponsiveNavLink href={route('vehicles.index')} active={route().current('vehicles.*')}>مركباتي</ResponsiveNavLink>
                        )}
                        {user.roles?.includes('admin') && (
                            <ResponsiveNavLink href={route('admin.index')} active={route().current('admin.*')}>الإدارة</ResponsiveNavLink>
                        )}
                    </div>

                    <div className="border-t border-gray-200 dark:border-gray-700 pb-1 pt-4">
                        <div className="px-4 flex items-center gap-3 mb-3">
                            <img src={user.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=6366f1&color=fff`} className="w-10 h-10 rounded-xl object-cover" alt={user.name} />
                            <div>
                                <div className="text-base font-bold text-gray-800 dark:text-gray-200">{user.name}</div>
                                <div className="text-xs font-medium text-gray-500">{user.email}</div>
                            </div>
                        </div>
                        <div className="mt-1 space-y-1">
                            <ResponsiveNavLink href={route('profile.edit')}>👤 حسابي</ResponsiveNavLink>
                            {!user.is_verified && <ResponsiveNavLink href={route('verify-id')}>🪪 توثيق الهوية</ResponsiveNavLink>}
                            <ResponsiveNavLink href={route('notifications.index')}>🔔 التنبيهات</ResponsiveNavLink>
                            <ResponsiveNavLink href={route('chats.index')}>💬 الرسائل</ResponsiveNavLink>
                            <ResponsiveNavLink method="post" href={route('logout')} as="button">🚪 خروج</ResponsiveNavLink>
                        </div>
                    </div>
                </div>
            </nav>

            {header && (
                <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-100 dark:border-gray-700">
                    <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
                        {header}
                    </div>
                </header>
            )}

            <main>{children}</main>
        </div>
    );
}
