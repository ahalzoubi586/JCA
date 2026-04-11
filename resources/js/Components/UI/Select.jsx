import React from 'react';

export default function Select({ label, error, iconLeft, iconRight, children, className = "", ...props }) {
    return (
        <div className={`space-y-2 ${className}`}>
            {label && (
                <label className="block text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest px-1">
                    {label}
                </label>
            )}
            <div className="relative group">
                {iconRight && (
                    <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-xl group-focus-within:text-violet-500 transition-colors z-10">
                        {iconRight}
                    </div>
                )}
                
                <select 
                    {...props}
                    className={`
                        w-full appearance-none rounded-2xl border-gray-100 dark:border-gray-700 dark:bg-gray-900/50 dark:text-white 
                        focus:ring-4 focus:ring-violet-500/10 focus:border-violet-500 transition-all 
                        py-3.5 font-bold shadow-sm
                        ${iconRight ? 'pr-12' : 'pr-4'}
                        ${iconLeft ? 'pl-20' : 'pl-10'}
                        ${error ? 'border-rose-300' : ''}
                    `}
                >
                    {children}
                </select>

                {iconLeft && (
                    <div className="absolute inset-y-0 left-0 pl-10 flex items-center pointer-events-none text-xl group-focus-within:text-violet-500 transition-colors z-10">
                        {iconLeft}
                    </div>
                )}

                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 9l-7 7-7-7"></path></svg>
                </div>
            </div>
            {error && <p className="text-rose-500 text-[10px] font-bold px-2">⚠️ {error}</p>}
        </div>
    );
}
