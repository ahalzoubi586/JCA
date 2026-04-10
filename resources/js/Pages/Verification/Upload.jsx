import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';

export default function Upload({ is_verified, has_document }) {
    const { data, setData, post, processing, errors } = useForm({
        id_document: null,
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('verify-id.upload'), {
            forceFormData: true,
        });
    };

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-bold text-gray-800 dark:text-gray-200">توثيق الهوية</h2>}>
            <Head title="توثيق الهوية" />

            <div className="max-w-2xl mx-auto px-4 py-16">
                <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl border dark:border-gray-700 overflow-hidden">
                    {/* Status Banner */}
                    <div className={`px-8 py-4 text-center text-white font-bold text-sm ${is_verified ? 'bg-emerald-500' : has_document ? 'bg-amber-500' : 'bg-blue-500'}`}>
                        {is_verified ? '✅ حسابك موثّق بالكامل!' : has_document ? '⏳ وثيقتك قيد المراجعة من قِبل الفريق...' : '🆔 أكمل توثيق هويتك لتفعيل حسابك كاملاً'}
                    </div>

                    <div className="p-8 space-y-8">
                        <div className="text-center space-y-3">
                            <div className="w-20 h-20 rounded-2xl bg-violet-50 dark:bg-violet-900/20 flex items-center justify-center text-4xl mx-auto">🪪</div>
                            <h1 className="text-2xl font-black text-gray-900 dark:text-white">رفع وثيقة الهوية</h1>
                            <p className="text-gray-500 dark:text-gray-400 max-w-sm mx-auto">
                                قم برفع صورة واضحة من بطاقة هويتك الوطنية أو رخصة القيادة. التوثيق يُعزز ثقة المجتمع ويتيح لك جميع مميزات المنصة.
                            </p>
                        </div>

                        {!is_verified && (
                            <form onSubmit={submit} className="space-y-6">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                                        الوثيقة (JPG, PNG, أو PDF - حتى 5MB)
                                    </label>
                                    <input
                                        type="file"
                                        accept=".jpg,.jpeg,.png,.pdf"
                                        onChange={e => setData('id_document', e.target.files[0])}
                                        className="block w-full text-sm text-gray-500 file:mr-4 file:py-3 file:px-6 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-violet-50 file:text-violet-700 hover:file:bg-violet-100 dark:file:bg-violet-900/20 dark:file:text-violet-400 transition"
                                    />
                                    {errors.id_document && <p className="text-rose-500 text-xs mt-1">{errors.id_document}</p>}
                                </div>

                                <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800 rounded-xl p-4">
                                    <h4 className="font-bold text-amber-800 dark:text-amber-400 text-sm mb-2">📋 تعليمات هامة:</h4>
                                    <ul className="text-xs text-amber-700 dark:text-amber-500 space-y-1 list-inside list-disc">
                                        <li>تأكد من وضوح جميع البيانات في الصورة</li>
                                        <li>الصورة يجب أن تظهر وجهك بوضوح في الهوية</li>
                                        <li>ستتم المراجعة خلال 24 ساعة عمل</li>
                                        <li>بياناتك محمية ولا تُشارك مع أي طرف ثالث</li>
                                    </ul>
                                </div>

                                <button
                                    type="submit"
                                    disabled={processing || !data.id_document}
                                    className="w-full py-4 bg-violet-600 hover:bg-violet-700 text-white font-black text-lg rounded-2xl shadow-lg shadow-violet-500/25 disabled:opacity-50 disabled:cursor-not-allowed transition"
                                >
                                    {processing ? 'جارٍ الرفع...' : 'رفع وثيقة الهوية'}
                                </button>
                            </form>
                        )}

                        {is_verified && (
                            <div className="text-center py-4">
                                <div className="text-6xl mb-4">✅</div>
                                <p className="text-emerald-600 font-bold text-lg">حسابك موثّق بالكامل!</p>
                                <p className="text-gray-500 text-sm mt-2">يمكنك الآن الاستفادة من جميع مميزات المنصة.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
