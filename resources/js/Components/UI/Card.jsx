import React from 'react';

export default function Card({ children, className = '', ...props }) {
    return (
        <div 
            className={`bg-white dark:bg-gray-800 p-6 rounded-xl shadow border dark:border-gray-700 ${className}`} 
            {...props}
        >
            {children}
        </div>
    );
}
