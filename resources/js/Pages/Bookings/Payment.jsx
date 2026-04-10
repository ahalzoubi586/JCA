import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

export default function Payment({ booking: bookingData, driver: driverData }) {
    const booking = bookingData.data;
    const driver = driverData.data;

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">إتمام الدفع</h2>}>
            <Head title="إتمام الدفع" />
            
            <div className="max-w-2xl mx-auto px-4 py-10">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow border dark:border-gray-700 text-center">
                    <div className="mb-6">
                        <span className="text-4xl">
                            {booking.payment_method === 'cliq' ? '📱' : '📲'}
                        </span>
                        <h3 className="text-xl font-bold mt-4 text-gray-900 dark:text-gray-100">تحويل {booking.payment_method === 'cliq' ? 'CliQ' : 'ZainCash'}</h3>
                    </div>

                    <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-600 mb-6 text-left">
                        <p className="text-sm text-gray-500 mb-2">تعليمات الدفع:</p>
                        <ol className="list-decimal list-inside text-sm text-gray-700 dark:text-gray-300 space-y-2">
                            <li>افتح تطبيق البنك أو المحفظة الإلكترونية.</li>
                            <li>قم بتحويل مبلغ <span className="font-bold text-violet-600 dark:text-violet-400">{booking.total_price} د.أ</span> إلى رقم السائق:</li>
                            <div className="my-3 text-center">
                                <span className="font-mono text-xl font-bold bg-white dark:bg-gray-800 px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-600 selectable">
                                    {driver.phone}
                                </span>
                            </div>
                            <li>استخدم اسم السائق للتأكد: <span className="font-semibold">{driver.name}</span></li>
                            <li>سيتلقى السائق إشعاراً ويقوم بتأكيد حجزك!</li>
                        </ol>
                    </div>

                    <div className="flex gap-3">
                        <Link href={route('my-bookings')} className="flex-1 bg-violet-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-violet-700 text-center">
                            تم التحويل ✅
                        </Link>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
