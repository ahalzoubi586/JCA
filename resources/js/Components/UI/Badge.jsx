import React from 'react';

export default function Badge({ children, variant = 'gray', className = '', ...props }) {
    const variants = {
        emerald: 'bg-emerald-500 text-white',
        rose: 'bg-rose-500 text-white',
        amber: 'bg-amber-500 text-white',
        violet: 'bg-violet-500 text-white',
        indigo: 'bg-indigo-500 text-white',
        pink: 'bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-300',
        gray: 'bg-gray-500 text-white',
    };

    return (
        <span 
            className={`px-2 py-1 text-xs font-bold rounded ${variants[variant] || variants.gray} ${className}`}
            {...props}
        >
            {children}
        </span>
    );
}
