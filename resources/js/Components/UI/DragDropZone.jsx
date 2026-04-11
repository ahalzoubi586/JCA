import { useState, useRef, useCallback } from 'react';
import Cropper from 'react-easy-crop';
import getCroppedImg from '@/utils/cropImage';

export default function DragDropZone({ onFileSelect, accept = "image/*", label = "قم برفع أو إسقاط الصورة هنا", error = null, preview = null, aspectRatio = null }) {
    const [isDragging, setIsDragging] = useState(false);
    const [localPreview, setLocalPreview] = useState(preview);
    const fileInputRef = useRef(null);

    // Cropper States
    const [isCropping, setIsCropping] = useState(false);
    const [imageSrc, setImageSrc] = useState(null);
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [rotation, setRotation] = useState(0);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

    const onCropComplete = useCallback((croppedArea, croppedAreaPixels) => {
        setCroppedAreaPixels(croppedAreaPixels);
    }, []);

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
        if (accept.includes('image/') && !file.type.startsWith('image/')) {
            alert('الرجاء اختيار ملف صورة صالح.');
            return;
        }

        // If not an image, or accept doesn't require image, pass directly
        if (!file.type.startsWith('image/')) {
            onFileSelect(file);
            return;
        }

        const objectUrl = URL.createObjectURL(file);
        setImageSrc(objectUrl);
        setIsCropping(true);
        // Reset cropper controls
        setCrop({ x: 0, y: 0 });
        setZoom(1);
        setRotation(0);
    };

    const handleCropSave = async () => {
        if (!imageSrc || !croppedAreaPixels) return;

        try {
            const croppedFile = await getCroppedImg(imageSrc, croppedAreaPixels, rotation);
            const objectUrl = URL.createObjectURL(croppedFile);
            setLocalPreview(objectUrl);
            onFileSelect(croppedFile);
            setIsCropping(false);
        } catch (e) {
            console.error(e);
            alert("حدث خطأ أثناء قص الصورة.");
        }
    };

    const handleCancelCrop = () => {
        setIsCropping(false);
        setImageSrc(null);
        // Reset the file input so they can pick the same file again if they want
        if (fileInputRef.current) fileInputRef.current.value = '';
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
                        <p className="text-xs text-gray-500 dark:text-gray-400">PNG, JPG or GIF (Max: 5MB)</p>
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

            {/* Cropper Modal Popup */}
            {isCropping && imageSrc && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col h-[80vh]">
                        {/* Header */}
                        <div className="p-4 border-b dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900">
                            <h3 className="font-bold text-lg dark:text-white">تعديل الصورة</h3>
                            <button onClick={handleCancelCrop} className="text-gray-500 hover:text-rose-500">
                                ✖
                            </button>
                        </div>

                        {/* Cropper Area */}
                        <div className="relative flex-1 bg-gray-900">
                            <Cropper
                                image={imageSrc}
                                crop={crop}
                                zoom={zoom}
                                rotation={rotation}
                                aspect={aspectRatio}
                                onCropChange={setCrop}
                                onRotationChange={setRotation}
                                onCropComplete={onCropComplete}
                                onZoomChange={setZoom}
                            />
                        </div>

                        {/* Controls & Formatting */}
                        <div className="p-6 bg-white dark:bg-gray-800 space-y-4">
                            <div className="flex items-center gap-4">
                                <label className="text-sm font-bold dark:text-gray-300 whitespace-nowrap">التقريب (Zoom)</label>
                                <input 
                                    type="range" 
                                    min="1" max="3" step="0.1" 
                                    value={zoom} 
                                    onChange={(e) => setZoom(e.target.value)} 
                                    className="w-full accent-violet-600"
                                />
                            </div>
                            <div className="flex items-center gap-4">
                                <label className="text-sm font-bold dark:text-gray-300 whitespace-nowrap">التدوير (Rotate)</label>
                                <input 
                                    type="range" 
                                    min="0" max="360" step="1" 
                                    value={rotation} 
                                    onChange={(e) => setRotation(e.target.value)} 
                                    className="w-full accent-violet-600"
                                />
                            </div>

                            <div className="flex gap-3 pt-4 border-t dark:border-gray-700">
                                <button onClick={handleCropSave} className="flex-1 bg-violet-600 hover:bg-violet-700 text-white font-bold py-3 rounded-xl transition">
                                    قص وحفظ
                                </button>
                                <button onClick={handleCancelCrop} className="px-6 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 font-bold py-3 rounded-xl transition">
                                    إلغاء
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
