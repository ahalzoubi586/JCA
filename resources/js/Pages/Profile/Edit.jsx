import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import Card from '@/Components/UI/Card';
import Badge from '@/Components/UI/Badge';

export default function Edit({ mustVerifyEmail, status, auth }) {
    const user = auth.user;

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">الملف الشخصي</h2>}
        >
            <Head title="الملف الشخصي" />

            <div className="py-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Profile Header */}
                <Card className="mb-8 p-8">
                    <div className="flex flex-col sm:flex-row items-center gap-6 text-right">
                        <div className="relative">
                            <img
                                src={user.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=6366f1&color=fff&size=128`}
                                className="w-24 h-24 rounded-2xl object-cover border-4 border-violet-100 dark:border-violet-900 shadow-lg"
                                alt={user.name}
                            />
                            {user.is_verified && (
                                <span className="absolute -bottom-2 -right-2 bg-emerald-500 text-white text-xs px-2 py-0.5 rounded-full font-bold shadow">✓ موثّق</span>
                            )}
                        </div>
                        <div className="flex-1 text-center sm:text-right">
                            <h1 className="text-2xl font-black text-gray-900 dark:text-white">{user.name}</h1>
                            <p className="text-gray-500 text-sm mt-1">{user.email} • {user.phone}</p>
                            <div className="flex flex-wrap gap-2 mt-3 justify-center sm:justify-start">
                                <Badge variant={user.role === 'driver' ? 'violet' : user.role === 'both' ? 'emerald' : 'blue'}>
                                    {user.role === 'driver' ? '🚗 سائق' : user.role === 'passenger' ? '🧑 راكب' : '🔄 كلاهما'}
                                </Badge>
                                {user.rating_avg > 0 && (
                                    <Badge variant="amber">★ {user.rating_avg} ({user.rating_count} تقييم)</Badge>
                                )}
                                {user.city && <Badge variant="gray">📍 {user.city}</Badge>}
                            </div>
                        </div>
                        <div className="text-center">
                            {!user.is_verified && (
                                <Link
                                    href={route('verify-id')}
                                    className="inline-block bg-amber-50 border border-amber-200 text-amber-700 dark:bg-amber-900/20 dark:border-amber-800 dark:text-amber-400 px-4 py-2 rounded-xl text-sm font-bold hover:bg-amber-100 transition"
                                >
                                    ⚠️ وثّق حسابك
                                </Link>
                            )}
                        </div>
                    </div>
                </Card>

                <div className="grid lg:grid-cols-2 gap-8">
                    {/* Update Info */}
                    <Card className="p-6">
                        <h3 className="font-black text-gray-900 dark:text-white mb-6 text-lg">تعديل المعلومات الشخصية</h3>
                        <UpdateProfileInformationForm mustVerifyEmail={mustVerifyEmail} status={status} />
                    </Card>

                    {/* Password & Security */}
                    <div className="space-y-6">
                        <Card className="p-6">
                            <h3 className="font-black text-gray-900 dark:text-white mb-6 text-lg">تغيير كلمة المرور</h3>
                            <UpdatePasswordForm />
                        </Card>

                        <Card className="p-6 border-rose-100 dark:border-rose-900/30">
                            <h3 className="font-black text-rose-600 dark:text-rose-400 mb-4 text-lg">منطقة الخطر</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                                بمجرد حذف حسابك، ستُحذف جميع بياناتك وموردك بشكل دائم ولا يمكن التراجع عن ذلك.
                            </p>
                            <DeleteUserForm />
                        </Card>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

// Inline minimalist sub-forms (since imports need to exist)
function UpdateProfileInformationForm({ mustVerifyEmail, status }) {
    const { useForm, usePage, Link } = require('@inertiajs/react');
    const { auth } = usePage().props;
    const user = auth.user;
    const { data, setData, patch, errors, processing } = useForm({
        name: user.name,
        email: user.email,
        phone: user.phone || '',
        city: user.city || '',
    });
    return (
        <form onSubmit={e => { e.preventDefault(); patch(route('profile.update')); }} className="space-y-4">
            {[
                { key: 'name', label: 'الاسم الكامل', type: 'text' },
                { key: 'email', label: 'البريد الإلكتروني', type: 'email' },
                { key: 'phone', label: 'رقم الهاتف', type: 'tel' },
                { key: 'city', label: 'المدينة', type: 'text' },
            ].map(({ key, label, type }) => (
                <div key={key}>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
                    <input type={type} value={data[key]} onChange={e => setData(key, e.target.value)}
                        className="w-full rounded-xl border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-violet-500" />
                    {errors[key] && <p className="text-red-500 text-xs mt-1">{errors[key]}</p>}
                </div>
            ))}
            {status === 'profile-updated' && <p className="text-emerald-600 text-sm font-bold">✓ تم الحفظ!</p>}
            <button disabled={processing} className="bg-violet-600 text-white px-6 py-2 rounded-xl font-bold hover:bg-violet-700 disabled:opacity-50 transition">
                حفظ التعديلات
            </button>
        </form>
    );
}

function UpdatePasswordForm() {
    const { useForm } = require('@inertiajs/react');
    const { data, setData, put, errors, processing, reset } = useForm({ current_password: '', password: '', password_confirmation: '' });
    return (
        <form onSubmit={e => { e.preventDefault(); put(route('password.update'), { onSuccess: () => reset() }); }} className="space-y-4">
            {[
                { key: 'current_password', label: 'كلمة المرور الحالية' },
                { key: 'password', label: 'كلمة المرور الجديدة' },
                { key: 'password_confirmation', label: 'تأكيد كلمة المرور' },
            ].map(({ key, label }) => (
                <div key={key}>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
                    <input type="password" value={data[key]} onChange={e => setData(key, e.target.value)}
                        className="w-full rounded-xl border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-violet-500" />
                    {errors[key] && <p className="text-red-500 text-xs mt-1">{errors[key]}</p>}
                </div>
            ))}
            <button disabled={processing} className="bg-gray-800 dark:bg-gray-100 text-white dark:text-gray-900 px-6 py-2 rounded-xl font-bold hover:opacity-90 disabled:opacity-50 transition">
                تغيير كلمة المرور
            </button>
        </form>
    );
}

function DeleteUserForm() {
    const { useForm } = require('@inertiajs/react');
    const { data, setData, delete: destroy, processing, errors } = useForm({ password: '' });
    const [confirming, setConfirming] = require('react').useState(false);
    return confirming ? (
        <div className="space-y-4">
            <p className="text-sm font-bold text-gray-700 dark:text-gray-300">أدخل كلمة مرورك للتأكيد:</p>
            <input type="password" value={data.password} onChange={e => setData('password', e.target.value)}
                className="w-full rounded-xl border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-rose-500" placeholder="••••••••" />
            {errors.password && <p className="text-red-500 text-xs">{errors.password}</p>}
            <div className="flex gap-3">
                <button onClick={() => destroy(route('profile.destroy'))} disabled={processing}
                    className="bg-rose-600 text-white px-4 py-2 rounded-xl font-bold hover:bg-rose-700 disabled:opacity-50">
                    تأكيد الحذف
                </button>
                <button type="button" onClick={() => setConfirming(false)} className="px-4 py-2 rounded-xl border font-bold dark:border-gray-700 dark:text-gray-300">إلغاء</button>
            </div>
        </div>
    ) : (
        <button type="button" onClick={() => setConfirming(true)}
            className="bg-rose-50 border border-rose-200 text-rose-700 dark:bg-rose-900/10 dark:border-rose-800 dark:text-rose-400 px-4 py-2 rounded-xl font-bold hover:bg-rose-100 transition text-sm">
            حذف الحساب نهائياً
        </button>
    );
}
