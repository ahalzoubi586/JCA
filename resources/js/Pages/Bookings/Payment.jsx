import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import DragDropZone from '@/Components/UI/DragDropZone';

export default function Payment({ booking: bookingData, driver: driverData }) {
    const booking = bookingData.data;
    const driver = driverData.data;

    const { data, setData, post, processing, errors } = useForm({
        _method: 'put', // Using POST mapping directly but just in case, no wait, the route is generic POST
        transaction_ref: null,
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('bookings.processPayment', booking.id), {
            forceFormData: true,
        });
    };

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">إتمام الدفع وتحويل الكلفة</h2>}>
            <Head title="إتمام الدفع" />
            
            <div className="max-w-2xl mx-auto px-4 py-10">
                <form onSubmit={submit} className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow border dark:border-gray-700 text-center">
                    <div className="mb-6">
                        <span className="text-4xl">
                            {booking.payment_method === 'cliq' ? '📱' : '📲'}
                        </span>
                        <h3 className="text-xl font-bold mt-4 text-gray-900 dark:text-gray-100">تحويل {booking.payment_method === 'cliq' ? 'CliQ' : 'ZainCash'}</h3>
                    </div>

                    <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-600 mb-6 text-left">
                        <p className="text-sm text-gray-500 mb-2 font-bold">تعليمات الدفع:</p>
                        <ol className="list-decimal list-inside text-sm text-gray-700 dark:text-gray-300 space-y-2">
                            <li>افتح تطبيق البنك أو المحفظة الإلكترونية الخاصة بك.</li>
                            <li>قم بتحويل مبلغ <span className="font-bold text-violet-600 dark:text-violet-400 text-lg">{booking.total_price} د.أ</span> إلى السائق عبر الهاتف:</li>
                            <div className="my-3 text-center">
                                <span className="font-mono text-xl font-bold bg-white dark:bg-gray-800 px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-600 selectable shadow-inner tracking-widest text-gray-900 dark:text-white">
                                    {driver.phone}
                                </span>
                            </div>
                            <li>اسم المُستلِم المرتبط بالرقم للتأكيد هو: <span className="font-bold text-gray-900 dark:text-white">{driver.name}</span></li>
                            <li>التقط صورة لإيصال نجاح التحويل، وقم بإرفاقها في الصندوق أدناه ليتأكد السائق.</li>
                        </ol>
                    </div>

                    <div className="mb-6">
                        <h4 className="text-right text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">إرفاق إيصال الدفع / لقطة الشاشة:</h4>
                        <DragDropZone 
                            onFileSelect={(file) => setData('transaction_ref', file)} 
                            error={errors.transaction_ref}
                            label="اضغط هنا لإرفاق لقطة شاشة للإيصال الدفع"
                        />
                    </div>

                    <div className="flex gap-3">
                        <button type="submit" disabled={processing || !data.transaction_ref} className="flex-1 bg-violet-600 text-white font-bold py-4 px-6 rounded-xl shadow-lg hover:bg-violet-700 hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                            {processing ? 'جاري الإرسال...' : 'إرسال الإيصال وتأكيد حجزتي ✅'}
                        </button>
                        <Link href={route('my-bookings')} className="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 font-bold py-4 px-6 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition">
                            إلغاء وعودة
                        </Link>
                    </div>
                </form>
            </div>
        </AuthenticatedLayout>
    );
}
