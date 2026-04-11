import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm, usePage, router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import Badge from '@/Components/UI/Badge';
import { QRCodeSVG } from 'qrcode.react';

const Countdown = ({ targetDate }) => {
    const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0, finished: false });

    useEffect(() => {
        const calculate = () => {
            const now = new Date().getTime();
            const target = new Date(targetDate).getTime();
            const diff = target - now;

            if (diff <= 0) return { finished: true };

            return {
                days: Math.floor(diff / (1000 * 60 * 60 * 24)),
                hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
                minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
                seconds: Math.floor((diff % (1000 * 60)) / 1000),
                finished: false
            };
        };

        const timer = setInterval(() => {
            const res = calculate();
            setTimeLeft(res);
            if (res.finished) clearInterval(timer);
        }, 1000);

        return () => clearInterval(timer);
    }, [targetDate]);

    if (timeLeft.finished) {
        return <p className="text-sm font-black text-emerald-600 dark:text-emerald-400">انطلقت الرحلة 🚀</p>;
    }

    return (
        <div className="flex gap-2 items-baseline">
            <div className="flex flex-col">
                <span className="text-xl font-black text-gray-900 dark:text-white leading-none">{timeLeft.days}</span>
                <span className="text-[10px] text-gray-400 font-bold">يوم</span>
            </div>
            <span className="text-gray-300">:</span>
            <div className="flex flex-col">
                <span className="text-xl font-black text-gray-900 dark:text-white leading-none">{timeLeft.hours}</span>
                <span className="text-[10px] text-gray-400 font-bold">ساعة</span>
            </div>
            <span className="text-gray-300">:</span>
            <div className="flex flex-col">
                <span className="text-xl font-black text-gray-900 dark:text-white leading-none">{timeLeft.minutes}</span>
                <span className="text-[10px] text-gray-400 font-bold">دقيقة</span>
            </div>
            <span className="text-gray-300">:</span>
            <div className="flex flex-col">
                <span className="text-xl font-black text-gray-900 dark:text-white leading-none">{timeLeft.seconds}</span>
                <span className="text-[10px] text-gray-400 font-bold">ثانية</span>
            </div>
        </div>
    );
};

export default function Show({ trip: tripData, userBooking, hadCancelledBooking, messages: initialMessages }) {
    const { auth } = usePage().props;
    const trip = tripData.data || tripData;
    const booking = userBooking ? (userBooking.data || userBooking) : null;
    
    // Booking Form
    const { data, setData, post, processing, errors, delete: destroy } = useForm({
        seats_count: 1,
        waypoint_id: '',
        payment_method: 'cash',
    });

    // Chat Form & State
    const [messages, setMessages] = useState(initialMessages || []);
    const [activeUsers, setActiveUsers] = useState([]);
    const [chatInput, setChatInput] = useState('');
    const chatBoxRef = useRef(null);

    // Map Effect
    useEffect(() => {
        if (!window.L) return;
        const mapEl = document.getElementById('trip-map');
        if (!mapEl || mapEl._leaflet_id) return; // Prevent re-initialization

        const map = L.map('trip-map', { zoomControl: true, scrollWheelZoom: false });
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap'
        }).addTo(map);

        const fromLatLng = [trip.from_lat, trip.from_lng];
        const toLatLng = [trip.to_lat, trip.to_lng];

        const fromIcon = L.divIcon({ html: '<div class="w-4 h-4 rounded-full bg-violet-500 border-2 border-white shadow-lg shadow-violet-500/50"></div>', iconSize: [16,16] });
        const toIcon = L.divIcon({ html: '<div class="w-4 h-4 rounded bg-indigo-500 border-2 border-white shadow-lg shadow-indigo-500/50"></div>', iconSize: [16,16] });

        L.marker(fromLatLng, { icon: fromIcon }).addTo(map).bindPopup(trip.from_name);
        L.marker(toLatLng, { icon: toIcon }).addTo(map).bindPopup(trip.to_name);

        if (trip.waypoints && trip.waypoints.length > 0) {
            trip.waypoints.forEach((wp, index) => {
                const wpIcon = L.divIcon({ html: '<div class="w-3 h-3 rounded-full bg-amber-400 border-2 border-white shadow"></div>', iconSize: [12,12] });
                L.marker([wp.lat, wp.lng], { icon: wpIcon }).addTo(map).bindPopup(wp.name);
            });
        }

        const line = L.polyline([fromLatLng, toLatLng], { color: '#7c3aed', weight: 3, dashArray: '8,4', opacity: 0.8 }).addTo(map);
        map.fitBounds(line.getBounds(), { padding: [30, 30] });

        return () => {
            map.remove();
        };
    }, [trip]);

    const lastMarkedTripId = useRef(null);

    const markAsRead = (tripId) => {
        axios.post(route('chats.mark-read', tripId)).catch(e => console.error(e));
    };

    // Echo Chat Subscription
    useEffect(() => {
        if (chatBoxRef.current) {
            chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
        }

        if (window.Echo && auth.user && (booking || trip.driver.id === auth.user.id)) {
            // Initial sync: Mark as read via Inertia to refresh header counter (ONLY ONCE per trip visit)
            if (lastMarkedTripId.current !== trip.id) {
                lastMarkedTripId.current = trip.id;
                router.post(route('chats.mark-read', trip.id), {}, {
                    preserveScroll: true,
                    preserveState: true,
                    only: ['auth'] 
                });
            }

            const channel = window.Echo.join(`trip.${trip.id}`);
            
            channel.here((users) => {
                setActiveUsers(users);
            })
            .joining((user) => {
                setActiveUsers(prev => [...prev, user]);
            })
            .leaving((user) => {
                setActiveUsers(prev => prev.filter(u => u.id !== user.id));
            })
            .listen('.MessageSent', (e) => {
                if (e.user.id !== auth.user.id) {
                    setMessages(prev => [...prev, {
                        ...e,
                        sender_id: e.user.id,
                        sender: e.user,
                        created_at: new Date().toISOString(),
                        time_formatted: e.time
                    }]);
                    // Quietly mark as read on the backend for incoming real-time messages
                    markAsRead(trip.id);
                }
            });

            return () => {
                window.Echo.leave(`trip.${trip.id}`);
            };
        }
    }, [trip.id, auth.user, booking]);

    const scrollToBottom = () => {
        if (chatBoxRef.current) {
            chatBoxRef.current.scrollTo({
                top: chatBoxRef.current.scrollHeight,
                behavior: 'smooth'
            });
        }
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Send Message
    const sendMessage = async (e) => {
        e.preventDefault();
        if (!chatInput.trim()) return;

        const body = chatInput;
        setChatInput('');

        const tempMsg = {
            id: Date.now(),
            body: body,
            sender_id: auth.user.id,
            sender: auth.user,
            created_at: new Date().toISOString(),
            time_formatted: new Date().toLocaleTimeString('ar-JO', { hour: '2-digit', minute:'2-digit' })
        };
        
        setMessages(prev => [...prev, tempMsg]);

        try {
            await axios.post(`/trips/${trip.id}/messages`, { body });
        } catch (error) {
            console.error('Failed to send message', error);
        }
    };

    // Form Submissions
    const submitBooking = (e) => {
        e.preventDefault();
        post(route('bookings.store', trip.id));
    };

    const cancelBooking = (e) => {
        e.preventDefault();
        if (confirm('هل أنت متأكد من إلغاء الحجز؟')) {
            destroy(route('bookings.cancel', booking.id));
        }
    };

    const isDriver = auth.user?.id === trip.driver.id;
    const isPassengerActive = booking && ['pending', 'confirmed'].includes(booking.status);

    const pricePerSeat = Number(trip.price_per_seat);
    const totalPrice = (data.seats_count * pricePerSeat).toFixed(2);

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">تفاصيل الرحلة</h2>}>
            <Head title={`${trip.from_name} إلى ${trip.to_name}`} />
            
            <div className="max-w-5xl mx-auto px-4 py-10">
                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Main Info */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow border dark:border-gray-700">
                            <div className="flex items-start justify-between gap-4 mb-6">
                                <div>
                                    <div className="flex items-center gap-2 mb-3">
                                        {trip.is_women_only && <span className="bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-300 text-xs px-2 py-1 rounded">👩 للسيدات فقط</span>}
                                        <span className={`text-xs px-2 py-1 rounded text-white ${trip.status === 'active' ? 'bg-emerald-500' : trip.status === 'full' ? 'bg-amber-500' : 'bg-gray-500'}`}>
                                            {trip.status_label || trip.status}
                                        </span>
                                    </div>
                                    <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">{trip.from_name}</h1>
                                    <div className="flex items-center gap-2 my-2 text-gray-500 dark:text-gray-400 text-sm">
                                        ↓
                                    </div>
                                    <h2 className="text-xl font-bold text-gray-700 dark:text-gray-300">{trip.to_name}</h2>
                                </div>
                                <div className="text-left flex-shrink-0">
                                    <div className="text-3xl font-black text-violet-600 dark:text-violet-400">{trip.price_per_seat}</div>
                                    <div className="text-xs text-gray-500">د.أ / مقعد</div>
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4 mb-6">
                                <div className="p-4 bg-gray-50 dark:bg-gray-900/50 rounded-2xl border dark:border-gray-700">
                                    <p className="text-xs text-gray-500 font-bold mb-1">📅 التاريخ والوقت</p>
                                    <p className="text-lg font-black text-gray-900 dark:text-white">
                                        {trip.departure_time_label || new Date(trip.departure_time).toLocaleDateString('ar-JO', { weekday: 'long', day: 'numeric', month: 'long' })}
                                    </p>
                                    <p className="text-sm font-bold text-violet-600 dark:text-violet-400">
                                        الساعة {new Date(trip.departure_time).toLocaleTimeString('ar-JO', { hour: '2-digit', minute: '2-digit' })}
                                    </p>
                                </div>
                                <div className="p-4 bg-violet-50 dark:bg-violet-900/10 rounded-2xl border border-violet-100 dark:border-violet-900/30 overflow-hidden relative">
                                    <p className="text-xs text-violet-600 dark:text-violet-400 font-bold mb-1">⏳ انطلاق الرحلة خلال</p>
                                    <Countdown targetDate={trip.departure_time} />
                                    <div className="absolute -bottom-2 -left-2 text-4xl opacity-10">⏱️</div>
                                </div>
                            </div>

                            <div id="trip-map" className="h-64 rounded-xl z-0 mb-6 border dark:border-gray-600 relative"></div>
                        </div>

                        {/* Premium Chat Interface */}
                        {auth.user && (isPassengerActive || isDriver) && (
                            <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl shadow-violet-500/10 border border-gray-100 dark:border-gray-700 overflow-hidden flex flex-col h-[500px]">
                                {/* Chat Header */}
                                <div className="p-4 bg-gradient-to-r from-violet-600 to-indigo-600 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-xl">
                                            💬
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-white text-sm">محادثة الرحلة</h3>
                                            <p className="text-[10px] text-violet-100">تواصل مع السائق والركاب</p>
                                        </div>
                                    </div>
                                    {activeUsers.length > 0 && (
                                        <div className="flex -space-x-2 rtl:space-x-reverse items-center bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/20">
                                            <span className="text-[10px] text-white font-bold ml-2 italic">{activeUsers.length} متصل</span>
                                            {activeUsers.slice(0, 3).map(u => (
                                                <img key={u.id} src={u.avatar_url} className="w-5 h-5 rounded-full border border-white object-cover" title={u.name} />
                                            ))}
                                            {activeUsers.length > 3 && <span className="text-[8px] text-white font-black mr-1">+{activeUsers.length - 3}</span>}
                                        </div>
                                    )}
                                </div>

                                {/* Messages Area */}
                                <div ref={chatBoxRef} className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50 dark:bg-gray-900/50 custom-scrollbar">
                                    {messages.length === 0 ? (
                                        <div className="h-full flex flex-col items-center justify-center text-center p-10 opacity-40">
                                            <div className="text-5xl mb-4">👋</div>
                                            <p className="text-sm font-bold text-gray-500">ابدأ المحادثة الآن!</p>
                                            <p className="text-[10px] text-gray-400 mt-1">نسّق مع الركاب حول موعد التجمع أو نقطة اللقاء</p>
                                        </div>
                                    ) : (
                                        messages.map((msg, idx) => {
                                            const isMine = msg.sender_id === auth.user.id;
                                            const showAvatar = idx === 0 || messages[idx-1].sender_id !== msg.sender_id;

                                            return (
                                                <div key={msg.id || idx} className={`flex ${isMine ? 'flex-row' : 'flex-row-reverse'} items-start gap-3 animate-in fade-in slide-in-from-bottom-2 duration-300`}>
                                                    {/* Profile Pic Beside Message */}
                                                    <div className={`flex-shrink-0 transition-opacity duration-300 ${showAvatar ? 'opacity-100' : 'opacity-0'}`}>
                                                        <img 
                                                            src={msg.sender.avatar_url || 'https://ui-avatars.com/api/?name=User'} 
                                                            className="w-9 h-9 rounded-2xl object-cover ring-2 ring-white dark:ring-gray-800 shadow-sm" 
                                                            alt=""
                                                        />
                                                    </div>
                                                    
                                                    <div className={`flex flex-col ${isMine ? 'items-start' : 'items-end'} max-w-[80%]`}>
                                                        {showAvatar && !isMine && (
                                                            <span className="text-[10px] font-black text-violet-600 dark:text-violet-400 mb-1 px-1">{msg.sender.name}</span>
                                                        )}
                                                        <div className={`relative px-4 py-2.5 rounded-2xl shadow-sm text-sm leading-relaxed ${
                                                            isMine 
                                                                ? 'bg-gradient-to-br from-violet-600 to-indigo-600 text-white rounded-tr-none' 
                                                                : 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 border border-gray-100 dark:border-gray-700 rounded-tl-none'
                                                        }`}>
                                                            {msg.body}
                                                        </div>
                                                        <p className="text-[9px] text-gray-400 font-medium mt-1.5 flex items-center gap-1 px-1">
                                                            {msg.time_formatted || new Date(msg.created_at).toLocaleTimeString('ar-JO', {hour:'2-digit', minute:'2-digit'})}
                                                            {isMine && <span className="text-emerald-500">✓</span>}
                                                        </p>
                                                    </div>
                                                </div>
                                            );
                                        })
                                    )}
                                </div>

                                {/* Input Area */}
                                <div className="p-4 bg-white dark:bg-gray-800 border-t dark:border-gray-700">
                                    {['completed', 'cancelled'].includes(trip.status) ? (
                                        <div className="py-2 px-4 bg-gray-100 dark:bg-gray-900 rounded-xl text-center">
                                            <p className="text-xs text-gray-500 font-black">🔒 المحادثة مغلقة لرحلة {trip.status_label}</p>
                                        </div>
                                    ) : (
                                        <form onSubmit={sendMessage} className="relative flex items-center gap-2">
                                            <div className="relative flex-1">
                                                <input 
                                                    type="text" 
                                                    value={chatInput} 
                                                    onChange={e => setChatInput(e.target.value)} 
                                                    placeholder="اكتب رسالتك هنا..." 
                                                    className="w-full pl-12 pr-4 py-3 bg-gray-50 dark:bg-gray-900 border-none rounded-2xl text-sm focus:ring-2 focus:ring-violet-500/20 dark:text-white transition-all placeholder:text-gray-400" 
                                                    required 
                                                />
                                                <button 
                                                    type="button" 
                                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-xl grayscale hover:grayscale-0 transition-all"
                                                >
                                                    😊
                                                </button>
                                            </div>
                                            <button 
                                                type="submit" 
                                                className="w-12 h-12 bg-violet-600 hover:bg-violet-700 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-violet-600/30 transition-all hover:scale-105 active:scale-95"
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 rtl:scale-x-[-1]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                                    <line x1="22" y1="2" x2="11" y2="13"></line>
                                                    <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                                                </svg>
                                            </button>
                                        </form>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Driver Card */}
                        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow border dark:border-gray-700">
                            <h3 className="text-sm text-gray-500 dark:text-gray-400 mb-4 font-bold border-b dark:border-gray-700 pb-2">سائق الرحلة</h3>
                            <div className="flex items-center gap-3">
                                <img src={trip.driver.avatar_url} className="w-14 h-14 rounded-2xl object-cover border border-gray-200 dark:border-gray-600" alt="Driver" />
                                <div>
                                    <p className="font-bold text-gray-900 dark:text-white">{trip.driver.name}</p>
                                    <p className="text-xs text-amber-500 font-bold mt-1">★ {trip.driver.rating_avg} ({trip.driver.rating_count} تقييم)</p>
                                    {trip.driver.phone && (
                                        <p className="text-xs text-indigo-600 dark:text-indigo-400 font-black mt-2 flex items-center gap-1">
                                            📞 {trip.driver.phone}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Vehicle Card */}
                        {trip.vehicle && (
                            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow border dark:border-gray-700">
                                <h3 className="text-sm text-gray-500 dark:text-gray-400 mb-4 font-bold border-b dark:border-gray-700 pb-2">المركبة</h3>
                                <div className="flex items-center gap-4">
                                    <div className="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-900/20 flex flex-shrink-0 items-center justify-center text-3xl">
                                        🚘
                                    </div>
                                    <div>
                                        <p className="font-black text-gray-900 dark:text-white text-lg leading-tight">{trip.vehicle.make} <span className="text-gray-500 font-medium">{trip.vehicle.model || trip.vehicle.model_name}</span></p>
                                        <div className="mt-2 flex items-center gap-2">
                                            <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded text-xs tracking-widest font-mono border dark:border-gray-600">{trip.vehicle.plate_number}</span>
                                            <span className="text-xs text-gray-400 px-2 border-r dark:border-gray-600">{trip.vehicle.color}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Booking Card */}
                        {auth.user ? (
                            isDriver ? (
                                <div className="space-y-4">
                                    <p className="text-gray-500 dark:text-gray-400 font-bold mb-4 border-b dark:border-gray-700 pb-2">📦 إدارة الركاب والتحقق</p>
                                    
                                    {/* Trip QR Code for Boarding */}
                                    <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 text-center mb-6">
                                        <p className="text-xs text-gray-500 mb-3 font-bold italic">QR Code لركوب المسافرين 🤳</p>
                                        <div className="flex justify-center mb-3">
                                            <div className="p-3 bg-white rounded-2xl border-4 border-violet-100">
                                                <QRCodeSVG 
                                                    value={`${window.location.origin}/trips/${trip.id}/board`}
                                                    size={140}
                                                    level="H"
                                                    includeMargin={false}
                                                    imageSettings={{
                                                        src: "/logo.png",
                                                        x: undefined, y: undefined, height: 24, width: 24, excavate: true,
                                                    }}
                                                />
                                            </div>
                                        </div>
                                        <p className="text-[10px] text-gray-400">اطلب من الركاب عمل سكان لهذا الرمز عند ركوب السيارة للتحقق التلقائي</p>
                                    </div>

                                    {trip.bookings && trip.bookings.length > 0 ? (
                                        <div className="space-y-4">
                                            {/* Show Driver as first participant */}
                                            <div className="flex items-center gap-3 p-3 rounded-xl border border-violet-100 dark:border-violet-900/30 bg-violet-50/50 dark:bg-violet-900/10">
                                                <img src={trip.driver.avatar_url} className="w-9 h-9 rounded-full object-cover border-2 border-violet-200" alt="" />
                                                <div className="flex-1">
                                                    <p className="font-black text-xs text-violet-700 dark:text-violet-300 flex items-center gap-1">
                                                        {trip.driver.name}
                                                        <span className="bg-violet-600 text-white text-[8px] px-1 rounded">السائق 👑</span>
                                                    </p>
                                                    <p className="text-[9px] text-gray-500 mt-0.5">منظم الرحلة</p>
                                                </div>
                                            </div>

                                            {/* Grouped Bookings by Passenger */}
                                            {(() => {
                                                const grouped = trip.bookings.reduce((acc, b) => {
                                                    const pid = b.passenger.id;
                                                    if (!acc[pid]) acc[pid] = { ...b, seats_sum: 0, price_sum: 0, b_ids: [] };
                                                    acc[pid].seats_sum += b.seats_count;
                                                    acc[pid].price_sum += Number(b.total_price);
                                                    acc[pid].b_ids.push(b.id);
                                                    // If any part is pending, the group shows pending? or mixed
                                                    return acc;
                                                }, {});

                                                return Object.values(grouped).map(group => (
                                                    <div key={group.passenger.id} className="text-right p-4 rounded-xl border dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 hover:border-violet-200 transition-colors shadow-sm">
                                                        <div className="flex items-center gap-3 mb-3">
                                                            <img src={group.passenger.avatar_url} className="w-10 h-10 rounded-full object-cover shadow-sm border border-white" alt="" />
                                                            <div className="flex-1">
                                                                <p className="font-bold text-sm dark:text-white flex items-center justify-between">
                                                                    {group.passenger.name}
                                                                    <Badge variant={
                                                                        group.status === 'boarded' ? 'indigo' :
                                                                        group.status === 'confirmed' ? 'emerald' : 
                                                                        group.status === 'pending' ? 'amber' : 'rose'
                                                                    }>
                                                                        {group.status === 'boarded' ? 'تم الركوب ✅' : (group.status_label || group.status)}
                                                                    </Badge>
                                                                </p>
                                                                <div className="flex flex-col gap-1 mt-1">
                                                                    <p className="text-[10px] text-gray-500 font-bold">
                                                                        <span className="bg-violet-100 dark:bg-violet-900/30 text-violet-600 px-1 rounded">{group.seats_sum} مقاعد</span> • المجموع: {group.price_sum.toFixed(2)} د.أ
                                                                    </p>
                                                                    {group.passenger.phone && (
                                                                        <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-black flex items-center gap-1">
                                                                            <span className="text-[8px]">📞</span> {group.passenger.phone}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {/* Actions for Group */}
                                                        {group.status === 'pending' && (
                                                            <div className="flex gap-2">
                                                                <button 
                                                                    onClick={() => router.post(route('bookings.confirm', group.id))}
                                                                    className="flex-1 py-1.5 bg-emerald-500 text-white rounded-lg text-[10px] font-bold hover:bg-emerald-600 shadow-sm transition"
                                                                >
                                                                    تأكيد الحجز ✅
                                                                </button>
                                                                <button 
                                                                    onClick={() => { if(confirm('هل تريد إلغاء حجز هذا الراكب؟')) router.post(route('bookings.cancel', group.id)) }}
                                                                    className="px-3 py-1.5 border border-rose-200 text-rose-500 rounded-lg text-[10px] font-bold hover:bg-rose-50 transition"
                                                                >
                                                                    إلغاء
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                ));
                                            })()}
                                        </div>
                                    ) : (
                                        <div className="py-10 text-center">
                                            <p className="text-gray-400 text-xs">لا يوجد ركاب حالياً</p>
                                        </div>
                                    )}
                                </div>
                            ) : booking ? (
                                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow border dark:border-gray-700 text-center">
                                    <div className="text-3xl mb-3">{booking.status === 'confirmed' ? '✅' : '⏳'}</div>
                                    <p className="font-bold text-gray-900 dark:text-white mb-2">{booking.status_label || booking.status}</p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">حجزك: {booking.seats_count} مقعد • {booking.total_price} د.أ</p>
                                    {isPassengerActive && (
                                        <button onClick={cancelBooking} className="w-full text-center text-sm px-4 py-2 bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400 rounded-lg hover:bg-rose-200 transition-colors">
                                            إلغاء الحجز
                                        </button>
                                    )}
                                </div>
                            ) : trip.status === 'active' && trip.remaining_seats > 0 ? (
                                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow border dark:border-gray-700">
                                    <h3 className="font-bold text-gray-900 dark:text-white mb-2">احجز مقعدك</h3>
                                    
                                    {hadCancelledBooking && (
                                        <div className="mb-4 p-2 bg-rose-50 dark:bg-rose-900/10 border border-rose-100 dark:border-rose-900/30 rounded-lg flex items-center gap-2">
                                            <span className="text-xl">⚠️</span>
                                            <p className="text-[10px] font-black text-rose-600 dark:text-rose-400">لقد قمت بإلغاء حجز سابق لهذه الرحلة. يمكنك الحجز مرة أخرى الآن.</p>
                                        </div>
                                    )}

                                    <form onSubmit={submitBooking} className="space-y-4">
                                        <div>
                                            <div className="flex justify-between items-center mb-1">
                                                <label className="block text-sm text-gray-700 dark:text-gray-300 font-medium">عدد المقاعد</label>
                                                <span className="text-[10px] text-gray-400 font-bold">(المقاعد للركاب فقط، السائق مستثنى)</span>
                                            </div>
                                            <select value={data.seats_count} onChange={e => setData('seats_count', e.target.value)} className="w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-violet-500">
                                                {[...Array(Math.min(trip.vehicle.seats_count || 4, trip.remaining_seats)).keys()].map(i => (
                                                    <option key={i+1} value={i+1}>{i+1} مقعد</option>
                                                ))}
                                            </select>
                                            {errors.seats_count && <p className="text-xs text-red-500 mt-1">{errors.seats_count}</p>}
                                        </div>

                                        <div className="p-3 bg-slate-50 dark:bg-slate-900/50 rounded-xl border dark:border-gray-700">
                                            <div className="flex items-center justify-between mb-2">
                                                <span className="text-xs text-gray-500">طريقة الدفع:</span>
                                                <span className="text-xs font-black text-violet-600 bg-violet-100 dark:bg-violet-900/40 px-2 py-0.5 rounded-full">محفظة واصلني 💳</span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="text-xs text-gray-500">رصيدك الحالي:</span>
                                                <span className={`text-xs font-black ${auth.user.wallet.balance >= totalPrice ? 'text-emerald-600' : 'text-rose-500'}`}>
                                                    {auth.user.wallet.balance} د.أ
                                                </span>
                                            </div>
                                            {auth.user.wallet.balance < totalPrice && (
                                                <div className="mt-2 text-center">
                                                    <Link href={route('wallet.index')} className="text-[10px] text-violet-600 underline font-black">شحن المحفظة الآن</Link>
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex items-start gap-2 p-2 bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/30 rounded-lg">
                                            <span className="text-sm">🛡️</span>
                                            <div>
                                                <p className="text-[9px] font-black text-amber-700 dark:text-amber-300 leading-tight">
                                                    نظام الأمان: سيتم حجز المبلغ في المحفظة ولا يتم تسليمه للسائق إلا بعد ركوبك الحقيقي وتواجدك في السيارة.
                                                </p>
                                            </div>
                                        </div>

                                        <div className="p-3 bg-violet-50 dark:bg-violet-900/10 rounded-lg text-center">
                                            <p className="text-xs text-gray-500 border-gray-100">سعر الحجز</p>
                                            <p className="text-2xl font-black text-violet-600 dark:text-violet-400">{totalPrice} د.أ</p>
                                        </div>

                                        <button 
                                            disabled={processing || auth.user.wallet.balance < totalPrice} 
                                            type="submit" 
                                            className="w-full text-center px-4 py-3 bg-violet-600 text-white rounded-xl shadow-lg shadow-violet-600/20 hover:bg-violet-700 disabled:opacity-50 font-bold transition-all"
                                        >
                                            {auth.user.wallet.balance < totalPrice ? 'الرصيد غير كافٍ' : 'تأكيد الحجز والدفع'}
                                        </button>
                                        
                                        <div className="text-center">
                                            <p className="text-[8px] text-gray-400">بالضغط على تأكيد، أنت توافق على شروط الإلغاء وحفظ حقوق السائق والركاب.</p>
                                        </div>
                                    </form>
                                </div>
                             ) : (
                                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow border dark:border-gray-700 text-center">
                                    <p className="text-gray-500 dark:text-gray-400">هذه الرحلة ممتلئة أو غير متاحة.</p>
                                </div>
                            )
                        ) : (
                            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow border dark:border-gray-700 text-center">
                                <p className="text-gray-500 dark:text-gray-400 mb-4">يجب تسجيل الدخول للحجز.</p>
                                <Link href="/login" className="inline-block px-4 py-2 bg-violet-600 text-white rounded hover:bg-violet-700">تسجيل الدخول</Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
