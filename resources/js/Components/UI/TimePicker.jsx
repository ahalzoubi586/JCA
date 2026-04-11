import React, { useState, useEffect } from 'react';

export default function TimePicker({ value, onChange, label = "وقت الانطلاق" }) {
    // value is "HH:mm" 24h format
    const [hour, setHour] = useState("12");
    const [minute, setMinute] = useState("00");
    const [period, setPeriod] = useState("AM");

    useEffect(() => {
        if (value) {
            const [h, m] = value.split(':');
            const hInt = parseInt(h);
            const p = hInt >= 12 ? "PM" : "AM";
            const displayH = hInt % 12 || 12;
            setHour(displayH.toString().padStart(2, '0'));
            setMinute(m);
            setPeriod(p);
        }
    }, [value]);

    const handleUpdate = (newH, newM, newP) => {
        let h24 = parseInt(newH);
        if (newP === "PM" && h24 < 12) h24 += 12;
        if (newP === "AM" && h24 === 12) h24 = 0;
        const finalValue = `${h24.toString().padStart(2, '0')}:${newM}`;
        onChange(finalValue);
    };

    const hours = Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, '0'));
    const minutes = Array.from({ length: 12 }, (_, i) => (i * 5).toString().padStart(2, '0'));

    return (
        <div className="space-y-2">
            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">{label}</label>
            <div className="flex gap-2" dir="ltr">
                {/* Hour */}
                <div className="flex-1 relative">
                    <select 
                        value={hour} 
                        onChange={(e) => { setHour(e.target.value); handleUpdate(e.target.value, minute, period); }}
                        className="w-full appearance-none rounded-xl border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 dark:text-white px-4 py-3 font-black focus:ring-violet-500 transition shadow-sm text-center"
                    >
                        {hours.map(h => <option key={h} value={h}>{h}</option>)}
                    </select>
                    <span className="absolute -top-2 left-3 bg-white dark:bg-gray-800 text-[8px] font-black text-violet-500 px-1 rounded">HOUR</span>
                </div>

                <span className="flex items-center text-xl font-bold text-gray-400">:</span>

                {/* Minute */}
                <div className="flex-1 relative">
                    <select 
                        value={minute} 
                        onChange={(e) => { setMinute(e.target.value); handleUpdate(hour, e.target.value, period); }}
                        className="w-full appearance-none rounded-xl border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 dark:text-white px-4 py-3 font-black focus:ring-violet-500 transition shadow-sm text-center"
                    >
                        {minutes.map(m => <option key={m} value={m}>{m}</option>)}
                    </select>
                    <span className="absolute -top-2 left-3 bg-white dark:bg-gray-800 text-[8px] font-black text-violet-500 px-1 rounded">MIN</span>
                </div>

                {/* Period */}
                <div className="flex gap-0.5 bg-gray-100 dark:bg-gray-900 p-1 rounded-xl border dark:border-gray-700">
                    {["AM", "PM"].map(p => (
                        <button
                            key={p}
                            type="button"
                            onClick={() => { setPeriod(p); handleUpdate(hour, minute, p); }}
                            className={`px-3 py-1 font-black text-xs rounded-lg transition-all ${period === p ? 'bg-violet-600 text-white shadow-lg' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-200'}`}
                        >
                            {p}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
