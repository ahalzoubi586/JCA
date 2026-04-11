import React from 'react';
import { Link } from '@inertiajs/react';
import Badge from './Badge';
import { TRIP_STATUS_LABEL } from '@/lib/constants';
import { formatDateTime, classNames } from '@/lib/utils';

export default function TripCard({ trip, actionLabel, actionUrl, variant = 'passenger', className = '' }) {
    const isDriverView = variant === 'driver';

    // Get status UI config
    const rawStatus = variant === 'passenger' && trip.current_user_booking_status === 'cancelled' 
        ? 'cancelled' 
        : trip.status;
        
    const statusCfg = TRIP_STATUS_LABEL[rawStatus] || { 
        label: rawStatus === 'cancelled' ? 'ملغي' : (trip.status_label || rawStatus), 
        color: rawStatus === 'cancelled' ? 'rose' : 'gray' 
    };

    return (
        <div className={classNames(
            "flex flex-col sm:flex-row items-center justify-between border dark:border-gray-700 p-4 rounded-xl gap-4 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors",
            className
        )}>
            {/* Driver Avatar (If passenger view) */}
            {!isDriverView && (
                <div className="w-12 h-12 flex-shrink-0">
                    <img 
                        src={trip.driver?.avatar_url || 'https://ui-avatars.com/api/?name=Driver'} 
                        className="w-full h-full rounded-full object-cover border border-gray-200 dark:border-gray-600" 
                        alt="Driver" 
                    />
                </div>
            )}

            <div className={`flex-1 ${!isDriverView ? 'text-center md:text-right' : 'text-right'}`}>
                <p className="font-extrabold text-gray-900 dark:text-gray-100 text-lg">
                    {trip.from_name} <span className="text-gray-400 font-normal px-1">→</span> {trip.to_name}
                </p>
                <div className="text-xs text-gray-500 dark:text-gray-400 mt-1 flex flex-wrap gap-2 items-center justify-center md:justify-start">
                    <span>🕒 {formatDateTime(trip.departure_time)}</span>
                    {isDriverView ? (
                        <span className="font-bold text-violet-500">• {trip.bookings?.length || trip.confirmed_bookings?.length || 0} حجوزات</span>
                    ) : (
                        <span>• سائق: <span className="font-semibold">{trip.driver?.name}</span></span>
                    )}
                    {trip.is_women_only && <Badge variant="pink" className="mr-1 py-0.5">👩 للسيدات فقط</Badge>}
                </div>
                {!isDriverView && trip.price_per_seat && (
                    <p className="text-sm font-black text-violet-600 dark:text-violet-400 mt-1">
                        {trip.price_per_seat} د.أ / مقعد
                    </p>
                )}
            </div>

            <div className="flex flex-col items-center sm:items-end gap-2 flex-shrink-0">
                {rawStatus && (
                    <Badge variant={statusCfg.color} className="text-xs">
                        {statusCfg.label}
                    </Badge>
                )}
                
                {actionUrl && (
                    <Link 
                        href={actionUrl} 
                        className={classNames(
                            "px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap transition-colors",
                            isDriverView 
                                ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400 hover:bg-indigo-200 dark:hover:bg-indigo-900/50' 
                                : 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400 hover:bg-violet-200 dark:hover:bg-violet-900/50'
                        )}
                    >
                        {actionLabel || 'التفاصيل'}
                    </Link>
                )}
            </div>
        </div>
    );
}
