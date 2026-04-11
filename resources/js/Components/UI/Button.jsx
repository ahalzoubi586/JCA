import React from 'react';

export default function Button({ 
    children, 
    variant = "primary", 
    size = "md",
    iconLeft, 
    iconRight, 
    onlyIcon = false,
    processing = false, 
    className = "", 
    ...props 
}) {
    const variants = {
        primary: "bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white shadow-xl shadow-violet-500/20 active:scale-95",
        secondary: "bg-gray-50 dark:bg-gray-900/50 text-gray-500 hover:text-gray-700 dark:hover:text-white border border-gray-100 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 active:scale-95",
        danger: "bg-rose-50 dark:bg-rose-900/10 text-rose-600 hover:bg-rose-100 dark:hover:bg-rose-900/30 border border-rose-100 dark:border-rose-900/30 active:scale-95",
        success: "bg-emerald-500 hover:bg-emerald-600 text-white shadow-xl shadow-emerald-500/20 active:scale-95",
        ghost: "bg-transparent text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-600 dark:hover:text-gray-200 active:scale-95"
    };

    const sizes = {
        sm: onlyIcon ? "p-2 rounded-xl" : "py-2 px-4 text-xs rounded-xl",
        md: onlyIcon ? "p-3 rounded-2xl" : "py-3.5 px-6 text-sm rounded-2xl",
        lg: onlyIcon ? "p-5 rounded-3xl" : "py-4.5 px-10 text-lg rounded-[2rem]",
        xl: onlyIcon ? "p-6 rounded-[2rem]" : "py-6 px-12 text-xl rounded-[2.5rem]"
    };

    return (
        <button
            {...props}
            disabled={processing}
            className={`
                flex items-center justify-center gap-2.5 font-black transition-all transform 
                disabled:opacity-50 disabled:cursor-not-allowed leading-none
                ${variants[variant]}
                ${sizes[size]}
                ${className}
            `}
        >
            {processing ? (
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
            ) : (
                <>
                    {iconRight && <span className="text-xl leading-none">{iconRight}</span>}
                    {!onlyIcon && children}
                    {iconLeft && <span className="text-xl leading-none">{iconLeft}</span>}
                </>
            )}
            {processing && !onlyIcon && <span className="animate-pulse opacity-50">جاري...</span>}
        </button>
    );
}
