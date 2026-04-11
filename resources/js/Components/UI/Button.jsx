import React from 'react';

export default function Button({ children, variant = "primary", processing = false, className = "", ...props }) {
    const variants = {
        primary: "bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white shadow-xl shadow-violet-500/20 active:scale-95",
        secondary: "bg-gray-50 dark:bg-gray-900/50 text-gray-500 hover:text-gray-700 dark:hover:text-white border border-gray-100 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 active:scale-95",
        danger: "bg-rose-50 dark:bg-rose-900/10 text-rose-600 hover:bg-rose-100 dark:hover:bg-rose-900/30 border border-rose-100 dark:border-rose-900/30 active:scale-95",
        success: "bg-emerald-500 hover:bg-emerald-600 text-white shadow-xl shadow-emerald-500/20 active:scale-95"
    };

    return (
        <button
            {...props}
            disabled={processing}
            className={`
                flex items-center justify-center gap-2 py-4 px-8 rounded-2xl font-black transition-all transform 
                disabled:opacity-50 disabled:cursor-not-allowed
                ${variants[variant]}
                ${className}
            `}
        >
            {processing ? (
                <>
                    <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>جاري...</span>
                </>
            ) : children}
        </button>
    );
}
