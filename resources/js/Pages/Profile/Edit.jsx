import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import Card from '@/Components/UI/Card';
import Badge from '@/Components/UI/Badge';
import Input from '@/Components/UI/Input';
import Button from '@/Components/UI/Button';
import React, { useState } from 'react';

export default function Edit({ mustVerifyEmail, status }) {
    const { auth } = usePage().props;
    const user = auth.user;

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-black leading-tight text-gray-800 dark:text-gray-200">إدارة الملف الشخصي</h2>}
        >
            <Head title="الملف الشخصي" />

            <div className="py-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Profile Header */}
                <Card className="mb-8 p-8 overflow-hidden relative">
                    {/* Decorative Background */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-violet-500/5 rounded-full -mr-32 -mt-32 blur-3xl"></div>
                    
                    <div className="flex flex-col sm:flex-row items-center gap-8 relative z-10">
                        <div className="relative">
                            <img
                                src={user.avatar_url}
                                className="w-32 h-32 rounded-[2.5rem] object-cover border-4 border-white dark:border-gray-800 shadow-2xl shadow-violet-500/20"
                                alt={user.name}
                            />
                            {user.is_verified && (
                                <div className="absolute -bottom-2 -right-2 bg-emerald-500 text-white text-[10px] px-3 py-1 rounded-full font-black shadow-lg border-2 border-white dark:border-gray-800 uppercase tracking-tighter animate-bounce-in">
                                    ✓ موثّق
                                </div>
                            )}
                        </div>
                        
                        <div className="flex-1 text-center sm:text-right">
                            <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">{user.name}</h1>
                            <p className="text-gray-500 dark:text-gray-400 font-medium mt-1.5 flex items-center justify-center sm:justify-start gap-2">
                                <span>{user.email}</span>
                                <span className="w-1 h-1 bg-gray-300 dark:bg-gray-600 rounded-full"></span>
                                <span>{user.phone}</span>
                            </p>
                            
                            <div className="flex flex-wrap gap-2.5 mt-4 justify-center sm:justify-start">
                                <Badge variant={user.role === 'driver' ? 'violet' : user.role === 'both' ? 'emerald' : 'blue'}>
                                    {user.role === 'driver' ? '🚗 سائق' : user.role === 'passenger' ? '🧑 راكب' : '🔄 كلاهما'}
                                </Badge>
                                {user.rating_avg > 0 && (
                                    <Badge variant="amber">★ {user.rating_avg} ({user.rating_count} تقييم)</Badge>
                                )}
                                {user.city && <Badge variant="gray">📍 {user.city}</Badge>}
                            </div>
                        </div>

                        {!user.is_verified && (
                            <div className="sm:ml-auto">
                                <Button 
                                    href={route('verify-id')}
                                    as={Link}
                                    variant="warning"
                                    size="sm"
                                    iconRight="🪪"
                                >
                                    وثّق هويتك الآن
                                </Button>
                            </div>
                        )}
                    </div>
                </Card>

                <div className="grid lg:grid-cols-2 gap-8">
                    {/* Update Info Form */}
                    <div className="space-y-8">
                        <Card className="p-8">
                            <div className="flex items-center gap-3 mb-8">
                                <div className="w-10 h-10 rounded-2xl bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center text-xl">👤</div>
                                <h3 className="font-black text-gray-900 dark:text-white text-lg">المعلومات الأساسية</h3>
                            </div>
                            <UpdateProfileInformationForm mustVerifyEmail={mustVerifyEmail} status={status} />
                        </Card>
                    </div>

                    {/* Security & Danger Area */}
                    <div className="space-y-8">
                        <Card className="p-8">
                            <div className="flex items-center gap-3 mb-8">
                                <div className="w-10 h-10 rounded-2xl bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-xl">🔒</div>
                                <h3 className="font-black text-gray-900 dark:text-white text-lg">الأمان وكلمة المرور</h3>
                            </div>
                            <UpdatePasswordForm />
                        </Card>

                        <Card className="p-8 border-rose-100 dark:border-rose-900/30 bg-rose-50/30 dark:bg-rose-900/5">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-10 h-10 rounded-2xl bg-rose-100 dark:bg-rose-900/30 flex items-center justify-center text-xl">⚠️</div>
                                <h3 className="font-black text-rose-600 dark:text-rose-400 text-lg">منطقة الخطر</h3>
                            </div>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 leading-relaxed">
                                حذف حسابك سيؤدي إلى مسح جميع بياناتك، سجل رحلاتك، ورصيد محفظتك بشكل دائم. لا يمكن التراجع عن هذا الإجراء.
                            </p>
                            <DeleteUserForm />
                        </Card>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

/**
 * Sub-forms
 */

function UpdateProfileInformationForm({ mustVerifyEmail, status }) {
    const { user } = usePage().props.auth;
    const { data, setData, patch, errors, processing } = useForm({
        name: user.name,
        email: user.email,
        phone: user.phone || '',
        city: user.city || '',
    });

    const submit = (e) => {
        e.preventDefault();
        patch(route('profile.update'));
    };

    return (
        <form onSubmit={submit} className="space-y-6">
            <Input 
                label="الاسم الكامل" 
                value={data.name} 
                onChange={e => setData('name', e.target.value)}
                error={errors.name}
                iconRight="🏷️"
            />
            
            <Input 
                label="البريد الإلكتروني" 
                type="email"
                value={data.email} 
                onChange={e => setData('email', e.target.value)}
                error={errors.email}
                iconRight="📧"
            />

            <div className="grid grid-cols-2 gap-4">
                <Input 
                    label="رقم الهاتف" 
                    value={data.phone} 
                    onChange={e => setData('phone', e.target.value)}
                    error={errors.phone}
                    iconRight="📱"
                />
                <Input 
                    label="المدينة" 
                    value={data.city} 
                    onChange={e => setData('city', e.target.value)}
                    error={errors.city}
                    iconRight="📍"
                />
            </div>

            <div className="flex items-center gap-4 pt-4">
                <Button processing={processing} iconRight="✨">حفظ التغييرات</Button>
                {status === 'profile-updated' && (
                    <span className="text-emerald-500 font-black text-sm animate-bounce-in">✓ تم الحفظ بنجاح</span>
                )}
            </div>
        </form>
    );
}

function UpdatePasswordForm() {
    const { data, setData, put, errors, processing, reset } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();
        put(route('password.update'), {
            onSuccess: () => reset(),
        });
    };

    return (
        <form onSubmit={submit} className="space-y-5">
            <Input 
                label="كلمة المرور الحالية" 
                type="password"
                value={data.current_password} 
                onChange={e => setData('current_password', e.target.value)}
                error={errors.current_password}
                iconRight="🔑"
            />
            <Input 
                label="كلمة المرور الجديدة" 
                type="password"
                value={data.password} 
                onChange={e => setData('password', e.target.value)}
                error={errors.password}
                iconRight="🛡️"
            />
            <Input 
                label="تأكيد كلمة المرور" 
                type="password"
                value={data.password_confirmation} 
                onChange={e => setData('password_confirmation', e.target.value)}
                error={errors.password_confirmation}
                iconRight="✅"
            />

            <div className="pt-2">
                <Button variant="secondary" processing={processing} iconRight="🔄">تحديث كلمة المرور</Button>
            </div>
        </form>
    );
}

function DeleteUserForm() {
    const { data, setData, delete: destroy, processing, errors } = useForm({ password: '' });
    const [confirming, setConfirming] = useState(false);

    const deleteAccount = (e) => {
        e.preventDefault();
        destroy(route('profile.destroy'));
    };

    if (confirming) {
        return (
            <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl border-2 border-rose-500/20 space-y-4 animate-bounce-in">
                <p className="text-sm font-bold text-gray-700 dark:text-gray-200">للأمان، يرجى إدخال كلمة المرور للتأكيد:</p>
                <Input 
                    type="password" 
                    value={data.password} 
                    onChange={e => setData('password', e.target.value)}
                    error={errors.password}
                    placeholder="••••••••"
                    iconRight="🔓"
                />
                <div className="flex gap-3 pt-2">
                    <Button variant="danger" processing={processing} onClick={deleteAccount}>تأكيد الحذف</Button>
                    <Button variant="ghost" onClick={() => setConfirming(false)}>إلغاء</Button>
                </div>
            </div>
        );
    }

    return (
        <Button variant="danger" onClick={() => setConfirming(true)} iconRight="🗑️" size="sm">
            حذف الحساب نهائياً
        </Button>
    );
}
