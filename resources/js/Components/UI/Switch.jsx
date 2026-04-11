import React from 'react';

export default function Switch({ label, description, checked, onChange, icon, color = "violet", className = "" }) {
    const colorMap = {
        violet: { 
            peer: 'peer-checked:bg-violet-600', 
            bg: 'bg-violet-50/50 dark:bg-violet-900/10 border-violet-100 dark:border-violet-800/50' 
        },
        emerald: { 
            peer: 'peer-checked:bg-emerald-500', 
            bg: 'bg-emerald-50/50 dark:bg-emerald-900/10 border-emerald-100 dark:border-emerald-800/50' 
        },
        pink: { 
            peer: 'peer-checked:bg-pink-500', 
            bg: 'bg-pink-50/50 dark:bg-pink-900/10 border-pink-100 dark:border-pink-800/50' 
        },
        amber: { 
            peer: 'peer-checked:bg-amber-500', 
            bg: 'bg-amber-50/50 dark:bg-amber-900/10 border-amber-100 dark:border-amber-800/50' 
        },
        indigo: { 
            peer: 'peer-checked:bg-indigo-600', 
            bg: 'bg-indigo-50/50 dark:bg-indigo-900/10 border-indigo-100 dark:border-indigo-800/50' 
        }
    };

    const activeTheme = colorMap[color] || colorMap.violet;

    return (
        <div className={`
            flex flex-col sm:flex-row items-center gap-6 p-6 rounded-[2rem] transition-all duration-300 border
            ${checked ? activeTheme.bg : 'bg-gray-50 dark:bg-gray-900/50 border-gray-100 dark:border-gray-700/50'}
            ${className}
        `}>
            {icon && (
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-lg shadow-gray-200 dark:shadow-none bg-white dark:bg-gray-800 border-2 border-transparent`}>
                    {icon}
                </div>
            )}
            <div className="flex-1 text-center sm:text-right">
                <h4 className="font-black text-lg text-gray-900 dark:text-gray-100">{label}</h4>
                {description && <p className="text-xs font-bold text-gray-400 dark:text-gray-500 mt-1 leading-relaxed">{description}</p>}
            </div>
            <div className="shrink-0">
                <label className="relative inline-flex items-center cursor-pointer group">
                    <input 
                        type="checkbox" 
                        checked={checked} 
                        onChange={e => onChange(e.target.checked)} 
                        className="sr-only peer" 
                    />
                    <div className={`
                        relative w-16 h-9 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 
                        peer-checked:after:translate-x-7 rtl:peer-checked:after:-translate-x-7 
                        ${activeTheme.peer}
                        after:content-[''] after:absolute after:top-1 after:left-1 rtl:after:right-1 rtl:after:left-auto 
                        after:bg-white after:rounded-full after:h-7 after:w-7 after:transition-all after:shadow-md 
                        group-hover:scale-105 transition-all
                    `}></div>
                </label>
            </div>
        </div>
    );
}
