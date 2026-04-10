import { Head, Link } from '@inertiajs/react';

export default function Welcome({ auth }) {
    return (
        <div className="min-h-screen bg-white dark:bg-gray-950 transition-colors duration-500">
            <Head title="وصّلني - التوصيل التشاركي للأردنيين" />
            
            {/* Navigation */}
            <nav className="fixed top-0 w-full z-50 bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border-b dark:border-gray-800">
                <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="w-10 h-10 bg-violet-600 rounded-xl flex items-center justify-center text-white font-black text-2xl shadow-lg shadow-violet-500/20">و</div>
                        <span className="text-2xl font-black text-gray-900 dark:text-white hidden sm:block">وصّلني</span>
                    </div>
                    
                    <div className="flex items-center gap-4">
                        {auth.user ? (
                            <Link href={route('dashboard')} className="bg-violet-600 hover:bg-violet-700 text-white px-5 py-2 rounded-xl font-bold shadow-lg shadow-violet-500/20 transition">لوحة التحكم</Link>
                        ) : (
                            <>
                                <Link href={route('login')} className="text-gray-600 dark:text-gray-300 font-bold hover:text-violet-600 transition">دخول</Link>
                                <Link href={route('register')} className="bg-violet-600 hover:bg-violet-700 text-white px-5 py-2 rounded-xl font-bold shadow-lg shadow-violet-500/20 transition">سجل مجاناً</Link>
                            </>
                        )}
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <header className="relative pt-32 pb-20 overflow-hidden">
                <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-violet-500/10 to-transparent -z-10 blur-3xl rounded-full"></div>
                <div className="absolute bottom-0 left-0 w-1/3 h-full bg-gradient-to-r from-emerald-500/5 to-transparent -z-10 blur-3xl rounded-full"></div>
                
                <div className="max-w-7xl mx-auto px-4 grid lg:grid-cols-2 gap-12 items-center">
                    <div className="text-right lg:text-right space-y-8 animate-in fade-in slide-in-from-right duration-700">
                        <h1 className="text-5xl lg:text-7xl font-black text-gray-900 dark:text-white leading-tight">
                            وفر بنزينك.. <br/>
                            <span className="text-transparent bg-clip-text bg-gradient-to-l from-violet-600 to-indigo-500">مشوارك صار أوفر</span>
                        </h1>
                        <p className="text-xl text-gray-600 dark:text-gray-400 max-w-lg ml-auto">
                            أول منصة أردنية تربط السائقين بالركاب المتوجهين لنفس المكان. شارك التكاليف، خفف أزمة السير، وابني صداقات جديدة.
                        </p>
                        
                        <div className="flex flex-wrap gap-4 justify-end">
                            <Link href={route('trips.index')} className="px-8 py-4 bg-violet-600 hover:bg-violet-700 text-white text-lg font-bold rounded-2xl shadow-xl shadow-violet-500/25 transition transform hover:-translate-y-1">
                                ابحث عن رحلة
                            </Link>
                            <Link href={route('trips.create')} className="px-8 py-4 bg-white dark:bg-gray-800 border-2 border-gray-100 dark:border-gray-700 text-gray-900 dark:text-white text-lg font-bold rounded-2xl hover:bg-gray-50 dark:hover:bg-gray-700 transition transform hover:-translate-y-1">
                                أعلن عن رحلتك
                            </Link>
                        </div>

                        <div className="pt-8 flex items-center justify-end gap-8 text-gray-400">
                            <div className="text-center">
                                <p className="text-2xl font-black text-gray-900 dark:text-white">+5,000</p>
                                <p className="text-xs">مستخدم نشط</p>
                            </div>
                            <div className="w-px h-8 bg-gray-200 dark:bg-gray-800"></div>
                            <div className="text-center">
                                <p className="text-2xl font-black text-gray-900 dark:text-white">+1,200</p>
                                <p className="text-xs">رحلة يومية</p>
                            </div>
                        </div>
                    </div>

                    <div className="relative animate-in fade-in zoom-in duration-1000">
                        <div className="absolute -inset-4 bg-violet-500/20 rounded-full blur-3xl opacity-50 animate-pulse"></div>
                        <div className="bg-white dark:bg-gray-900 p-4 rounded-[2.5rem] shadow-2xl border dark:border-gray-800 relative overflow-hidden group">
                           <img src="https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?q=80&w=2070&auto=format&fit=crop" className="rounded-[2rem] w-full h-[500px] object-cover transition duration-700 group-hover:scale-105" alt="Carpooling" />
                           <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end p-8">
                               <div className="text-white text-right">
                                   <p className="text-lg font-bold">من الزرقاء إلى عمان</p>
                                   <p className="text-sm opacity-80">أحمد وفّر 40 دينار بنزين أسبوعياً</p>
                               </div>
                           </div>
                        </div>
                    </div>
                </div>
            </header>

            {/* Features */}
            <section className="py-24 bg-gray-50 dark:bg-gray-900/50">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="text-center mb-16 space-y-4">
                        <h2 className="text-3xl font-black text-gray-900 dark:text-white italic underline decoration-violet-500 decoration-4 underline-offset-8">لماذا وصّلني؟</h2>
                        <p className="text-gray-500">مميزات صممت خصيصاً لتناسب مجتمعنا</p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {[
                            { title: 'موثوقية تامة', desc: 'نظام تقييم دقيق وتوثيق للهوية لكل من السائق والركاب لضمان الأمان.', icon: '🛡️' },
                            { title: 'توفير حقيقي', desc: 'قلص مصاريف المحروقات بنسبة تصل إلى 70% لكل مشوار يومي.', icon: '💰' },
                            { title: 'للسيدات فقط', desc: 'خيارات مخصصة للسيدات لضمان الخصوصية والراحة التامة.', icon: '👩' }
                        ].map((f, i) => (
                            <div key={i} className="bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-sm hover:shadow-xl transition-all border dark:border-gray-700 group hover:-translate-y-2">
                                <div className="w-16 h-16 bg-gray-50 dark:bg-gray-900 rounded-2xl flex items-center justify-center text-3xl mb-6 group-hover:bg-violet-600 group-hover:text-white transition-colors">{f.icon}</div>
                                <h3 className="text-xl font-extrabold text-gray-900 dark:text-white mb-3">{f.title}</h3>
                                <p className="text-gray-600 dark:text-gray-400 leading-relaxed">{f.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Call to Action */}
            <section className="py-20">
                <div className="max-w-5xl mx-auto px-4">
                    <div className="bg-violet-600 rounded-[3rem] p-12 text-center text-white relative overflow-hidden">
                        <div className="absolute -top-24 -left-24 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
                        <h2 className="text-4xl font-black mb-6">جاهز تبدأ مشوارك الجاي؟</h2>
                        <p className="text-lg text-white/80 mb-10 max-w-xl mx-auto">انضم لآلاف الأردنيين اللي غيّروا طريقتهم بالتنقل. سجل اليوم ووفّر وقتك وفلوسك.</p>
                        <Link href={route('register')} className="inline-block px-10 py-5 bg-white text-violet-600 font-black text-xl rounded-2xl hover:bg-gray-100 transition shadow-2xl">
                            سجل حسابك مجاناً
                        </Link>
                    </div>
                </div>
            </section>

            <footer className="py-12 border-t dark:border-gray-800">
                <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center text-white font-black">و</div>
                        <span className="text-xl font-black text-gray-900 dark:text-white">وصّلني</span>
                    </div>
                    <p className="text-gray-500 text-sm">© 2026 وصّلني. جميع الحقوق محفوظة للمجتمع الأردني.</p>
                    <div className="flex gap-6 text-gray-400">
                        <Link href="#" className="hover:text-violet-600 transition">الشروط والأحكام</Link>
                        <Link href="#" className="hover:text-violet-600 transition">سياسة الخصوصية</Link>
                    </div>
                </div>
            </footer>
        </div>
    );
}
