import React, { useState, useRef, useEffect } from 'react';
import ReactCrop, { centerCrop, makeAspectCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';

export default function DragDropZone({ onFileSelect, accept = "image/*", label = "قم برفع أو إسقاط الصورة هنا", error = null, preview = null, aspectRatio: initialAspect = null }) {
    const [image, setImage] = useState(preview);
    const [isDragging, setIsDragging] = useState(false);
    const [showEditor, setShowEditor] = useState(false);
    const [imgSrc, setImgSrc] = useState('');
    const imgRef = useRef(null);
    
    // Crop State
    const [crop, setCrop] = useState();
    const [completedCrop, setCompletedCrop] = useState();
    const [aspect, setAspect] = useState(initialAspect);
    const [rotation, setRotation] = useState(0);
    const [isCircle, setIsCircle] = useState(false);

    function onSelectFile(e) {
        if (e.target.files && e.target.files.length > 0) {
            setCrop(undefined); // Reset crop
            const reader = new FileReader();
            reader.addEventListener('load', () => {
                setImgSrc(reader.result?.toString() || '');
                setShowEditor(true);
            });
            reader.readAsDataURL(e.target.files[0]);
        }
    }

    function onImageLoad(e) {
        imgRef.current = e.currentTarget;
        if (aspect) {
            const { width, height } = e.currentTarget;
            const newCrop = centerCrop(
                makeAspectCrop({ unit: '%', width: 90 }, aspect, width, height),
                width,
                height
            );
            setCrop(newCrop);
        }
    }

    const handleSave = async () => {
        if (!completedCrop || !imgRef.current) return;

        const canvas = document.createElement('canvas');
        const scaleX = imgRef.current.naturalWidth / imgRef.current.width;
        const scaleY = imgRef.current.naturalHeight / imgRef.current.height;
        canvas.width = completedCrop.width;
        canvas.height = completedCrop.height;
        const ctx = canvas.getContext('2d');

        const pixelRatio = window.devicePixelRatio;
        canvas.width = completedCrop.width * scaleX;
        canvas.height = completedCrop.height * scaleY;

        ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
        ctx.imageSmoothingQuality = 'high';

        ctx.drawImage(
            imgRef.current,
            completedCrop.x * scaleX,
            completedCrop.y * scaleY,
            completedCrop.width * scaleX,
            completedCrop.height * scaleY,
            0,
            0,
            completedCrop.width * scaleX,
            completedCrop.height * scaleY
        );

        canvas.toBlob((blob) => {
            if (!blob) return;
            const file = new File([blob], 'cropped_image.jpg', { type: 'image/jpeg' });
            setImage(URL.createObjectURL(blob));
            onFileSelect(file);
            setShowEditor(false);
        }, 'image/jpeg');
    };

    const applyAspect = (ratio, circle = false) => {
        setAspect(ratio);
        setIsCircle(circle);
        if (imgRef.current) {
            const { width, height } = imgRef.current;
            const newCrop = centerCrop(
                ratio 
                    ? makeAspectCrop({ unit: '%', width: 90 }, ratio, width, height)
                    : { unit: '%', width: 90, height: 90, x: 5, y: 5 },
                width,
                height
            );
            setCrop(newCrop);
        }
    };

    return (
        <div className="w-full">
            <div 
                className={`relative group border-2 border-dashed rounded-2xl transition-all duration-300 overflow-hidden
                    ${isDragging ? 'border-violet-500 bg-violet-50' : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50'}
                    ${error ? 'border-rose-500 bg-rose-50' : ''}
                    ${image ? 'h-64' : 'h-48'}`}
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => { e.preventDefault(); setIsDragging(false); onSelectFile({ target: { files: e.dataTransfer.files } }); }}
                onClick={!image ? () => document.getElementById('cropFile').click() : undefined}
            >
                {image ? (
                    <div className="w-full h-full relative group">
                        <img src={image} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" alt="Preview" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                            <label className="bg-white text-gray-900 px-4 py-2 rounded-xl text-sm font-bold cursor-pointer shadow-lg hover:bg-gray-100 transition">
                                تغيير الصورة
                                <input type="file" id="cropFile" className="hidden" accept={accept} onChange={onSelectFile} />
                            </label>
                            <button 
                                type="button"
                                onClick={(e) => { e.stopPropagation(); setImage(null); onFileSelect(null); }}
                                className="bg-rose-500 text-white p-2 rounded-xl shadow-lg hover:bg-rose-600 transition"
                            >
                                🗑️
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center cursor-pointer p-6">
                        <div className="w-16 h-16 bg-white dark:bg-gray-800 rounded-2xl shadow-sm flex items-center justify-center text-3xl mb-4 group-hover:scale-110 transition-transform">
                            📸
                        </div>
                        <p className="text-sm font-bold text-gray-700 dark:text-gray-300 text-center">{label}</p>
                        <p className="text-xs text-gray-400 mt-2">اضغط هنا أو اسحب الصورة</p>
                        <input type="file" id="cropFile" className="hidden" accept={accept} onChange={onSelectFile} />
                    </div>
                )}
            </div>

            {error && <p className="mt-2 text-xs font-bold text-rose-500 flex items-center gap-1">⚠️ {error}</p>}

            {/* Editor Modal */}
            {showEditor && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4 overflow-y-auto">
                    <div className="bg-white dark:bg-gray-800 w-full max-w-4xl rounded-3xl overflow-hidden shadow-2xl flex flex-col animate-in fade-in zoom-in duration-300">
                        <div className="p-6 border-b dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900/50">
                            <div>
                                <h3 className="font-black text-gray-900 dark:text-white">تعديل الصورة</h3>
                                <p className="text-[10px] text-gray-500 mt-0.5">اسحب الزوايا لتحديد الجزء المطلوب</p>
                            </div>
                            <button onClick={() => setShowEditor(false)} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
                        </div>
                        
                        <div className="flex-1 min-h-[400px] flex items-center justify-center bg-gray-100 dark:bg-black/40 overflow-hidden relative">
                            <ReactCrop
                                crop={crop}
                                onChange={(c) => setCrop(c)}
                                onComplete={(c) => setCompletedCrop(c)}
                                aspect={aspect}
                                circularCrop={isCircle}
                                className="max-h-[60vh]"
                            >
                                <img 
                                    src={imgSrc} 
                                    onLoad={onImageLoad} 
                                    style={{ transform: `rotate(${rotation}deg)` }}
                                    className="max-h-[60vh] object-contain"
                                />
                            </ReactCrop>
                        </div>

                        <div className="p-6 space-y-6">
                            {/* Ratios */}
                            <div className="flex flex-wrap gap-2 justify-center">
                                <button onClick={() => applyAspect(null, false)} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${!aspect && !isCircle ? 'bg-violet-600 text-white' : 'bg-gray-100 text-gray-600'}`}>حر (Custom)</button>
                                <button onClick={() => applyAspect(1, false)} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${aspect === 1 && !isCircle ? 'bg-violet-600 text-white' : 'bg-gray-100 text-gray-600'}`}>مربع (1:1)</button>
                                <button onClick={() => applyAspect(16/9, false)} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${aspect === 16/9 ? 'bg-violet-600 text-white' : 'bg-gray-100 text-gray-600'}`}>16:9</button>
                                <button onClick={() => applyAspect(9/16, false)} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${aspect === 9/16 ? 'bg-violet-600 text-white' : 'bg-gray-100 text-gray-600'}`}>9:16</button>
                                <button onClick={() => applyAspect(1, true)} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${isCircle ? 'bg-violet-600 text-white' : 'bg-gray-100 text-gray-600'}`}>دائرة (Circle)</button>
                            </div>

                            <div className="flex items-center gap-6">
                                <div className="flex-1">
                                    <label className="block text-[10px] font-bold text-gray-400 mb-2 uppercase tracking-widest text-center">التدوير (Rotation)</label>
                                    <input 
                                        type="range" value={rotation} min={0} max={360} step={90} 
                                        onChange={(e) => setRotation(parseInt(e.target.value))} 
                                        className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-violet-600" 
                                    />
                                    <div className="flex justify-between mt-1 text-[8px] text-gray-400 font-mono">
                                        <span>0°</span><span>90°</span><span>180°</span><span>270°</span><span>360°</span>
                                    </div>
                                </div>
                                
                                <div className="flex gap-3 shrink-0">
                                    <button 
                                        type="button"
                                        onClick={handleSave}
                                        className="bg-violet-600 hover:bg-violet-700 text-white font-bold px-8 py-3 rounded-2xl shadow-xl shadow-violet-500/20 transition-all active:scale-95"
                                    >
                                        قص وحفظ ✅
                                    </button>
                                    <button 
                                        type="button"
                                        onClick={() => setShowEditor(false)}
                                        className="px-6 border-2 border-gray-100 dark:border-gray-700 text-gray-500 font-bold rounded-2xl hover:bg-gray-50 transition"
                                    >
                                        إلغاء
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
