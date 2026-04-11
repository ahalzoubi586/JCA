import { useState, useRef } from 'react';

export default function DragDropZone({ onFileSelect, accept = "image/*", label = "قم برفع أو إسقاط الصورة هنا", error = null, preview = null }) {
    const [isDragging, setIsDragging] = useState(false);
    const [localPreview, setLocalPreview] = useState(preview);
    const fileInputRef = useRef(null);

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) processFile(file);
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) processFile(file);
    };

    const processFile = (file) => {
        // Validate
        if (accept.includes('image/') && !file.type.startsWith('image/')) {
            alert('الرجاء اختيار ملف صورة صالح.');
            return;
        }

        // Generate Preview
        const objectUrl = URL.createObjectURL(file);
        setLocalPreview(objectUrl);

        // Pass to parent
        onFileSelect(file);
    };

    return (
        <div className="w-full">
            <div 
                className={`relative flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-2xl cursor-pointer transition-all ${
                    isDragging 
                        ? 'border-violet-500 bg-violet-50 dark:bg-violet-900/20' 
                        : error 
                            ? 'border-rose-400 bg-rose-50 dark:bg-rose-900/10' 
                            : 'border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700/50 hover:border-violet-400'
                }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
            >
                {localPreview ? (
                    <div className="absolute inset-0 p-2">
                        <img src={localPreview} className="w-full h-full object-cover rounded-xl" alt="Preview" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity rounded-xl flex items-center justify-center">
                            <span className="text-white font-bold bg-black/50 px-4 py-2 rounded-lg">تغيير الصورة</span>
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <svg className={`w-10 h-10 mb-3 ${isDragging ? 'text-violet-500' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
                        </svg>
                        <p className="mb-2 text-sm font-bold text-gray-700 dark:text-gray-300">
                            {label}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">PNG, JPG or GIF (Max: 2MB)</p>
                    </div>
                )}
                
                <input 
                    ref={fileInputRef}
                    type="file" 
                    className="hidden" 
                    accept={accept} 
                    onChange={handleFileChange}
                />
            </div>
            {error && <p className="text-rose-500 text-xs mt-2 font-bold">{error}</p>}
        </div>
    );
}
