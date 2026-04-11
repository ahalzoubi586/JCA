import React from 'react';

export default function Input({ label, error, icon, className = "", ...props }) {
    return (
        <div className={`space-y-2 ${className}`}>
            {label && (
                <label className="block text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest px-1">
                    {label}
                </label>
            )}
            <div className="relative group">
                {icon && (
                    <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-xl group-focus-within:text-violet-500 transition-colors">
                        {icon}
                    </div>
                )}
                <input 
                    {...props}
                    className={`
                        w-full rounded-2xl border-gray-100 dark:border-gray-700 dark:bg-gray-900/50 dark:text-white 
                        focus:ring-4 focus:ring-violet-500/10 focus:border-violet-500 transition-all 
                        py-3.5 font-bold shadow-sm placeholder:text-gray-300 dark:placeholder:text-gray-600
                        ${icon ? 'pr-12 pl-4' : 'px-4'}
                        ${error ? 'border-rose-300 ring-rose-500/10' : ''}
                    `}
                />
            </div>
            {error && <p className="text-rose-500 text-[10px] font-bold px-2 animate-pulse transition-all">⚠️ {error}</p>}
        </div>
    );
}
