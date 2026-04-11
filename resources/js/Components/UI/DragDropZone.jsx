import React, { useState, useCallback } from 'react';
import Cropper from 'react-easy-crop';

export default function DragDropZone({ onFileSelect, accept = "image/*", label = "قم برفع أو إسقاط الصورة هنا", error = null, preview = null, aspectRatio = 16/9 }) {
    const [image, setImage] = useState(preview);
    const [isDragging, setIsDragging] = useState(false);
    const [showEditor, setShowEditor] = useState(false);
    const [tempFile, setTempFile] = useState(null);
    
    // Cropper State
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [rotation, setRotation] = useState(0);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

    const onFileChange = (e) => {
        if (e.target.files && e.target.files.length > 0) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.addEventListener('load', () => {
                setTempFile(reader.result);
                setShowEditor(true);
            });
            reader.readAsDataURL(file);
        }
    };

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") setIsDragging(true);
        else if (e.type === "dragleave") setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const file = e.dataTransfer.files[0];
            const reader = new FileReader();
            reader.addEventListener('load', () => {
                setTempFile(reader.result);
                setShowEditor(true);
            });
            reader.readAsDataURL(file);
        }
    };

    const onCropComplete = useCallback((croppedArea, croppedAreaPixels) => {
        setCroppedAreaPixels(croppedAreaPixels);
    }, []);

    const createImage = (url) =>
        new Promise((resolve, reject) => {
            const image = new Image();
            image.addEventListener('load', () => resolve(image));
            image.addEventListener('error', (error) => reject(error));
            image.setAttribute('crossOrigin', 'anonymous');
            image.src = url;
        });

    const getCroppedImg = async (imageSrc, pixelCrop, rotation = 0) => {
        const image = await createImage(imageSrc);
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        const rotRad = (rotation * Math.PI) / 180;
        const { width: bWidth, height: bHeight } = {
            width: Math.abs(Math.cos(rotRad) * image.width) + Math.abs(Math.sin(rotRad) * image.height),
            height: Math.abs(Math.sin(rotRad) * image.width) + Math.abs(Math.cos(rotRad) * image.height),
        };

        canvas.width = bWidth;
        canvas.height = bHeight;

        ctx.translate(bWidth / 2, bHeight / 2);
        ctx.rotate(rotRad);
        ctx.translate(-image.width / 2, -image.height / 2);
        ctx.drawImage(image, 0, 0);

        const data = ctx.getImageData(pixelCrop.x, pixelCrop.y, pixelCrop.width, pixelCrop.height);
        canvas.width = pixelCrop.width;
        canvas.height = pixelCrop.height;
        ctx.putImageData(data, 0, 0);

        return new Promise((resolve) => {
            canvas.toBlob((blob) => {
                resolve(blob);
            }, 'image/jpeg');
        });
    };

    const handleSave = async () => {
        try {
            const croppedBlob = await getCroppedImg(tempFile, croppedAreaPixels, rotation);
            const croppedFile = new File([croppedBlob], "cropped_image.jpg", { type: "image/jpeg" });
            
            // Set for preview
            setImage(URL.createObjectURL(croppedBlob));
            onFileSelect(croppedFile);
            setShowEditor(false);
        } catch (e) {
            console.error(e);
        }
    };

    return (
        <div className="w-full">
            <div 
                className={`relative group border-2 border-dashed rounded-2xl transition-all duration-300 overflow-hidden
                    ${isDragging ? 'border-violet-500 bg-violet-50' : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50'}
                    ${error ? 'border-rose-500 bg-rose-50' : ''}
                    ${image ? 'h-64' : 'h-48'}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={!image ? () => document.getElementById('fileInput').click() : undefined}
            >
                {image ? (
                    <div className="w-full h-full relative group">
                        <img src={image} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" alt="Preview" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                            <label className="bg-white text-gray-900 px-4 py-2 rounded-xl text-sm font-bold cursor-pointer shadow-lg hover:bg-gray-100 transition">
                                تغيير الصورة
                                <input type="file" id="fileInput" className="hidden" accept={accept} onChange={onFileChange} />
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
                        <input type="file" id="fileInput" className="hidden" accept={accept} onChange={onFileChange} />
                    </div>
                )}
            </div>

            {error && <p className="mt-2 text-xs font-bold text-rose-500 flex items-center gap-1">⚠️ {error}</p>}

            {/* Simple Professional Modal Editor */}
            {showEditor && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 md:p-8">
                    <div className="bg-white dark:bg-gray-800 w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl flex flex-col h-[80vh]">
                        <div className="p-6 border-b dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900/50">
                            <h3 className="font-black text-gray-900 dark:text-white">تحرير الصورة</h3>
                            <button onClick={() => setShowEditor(false)} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
                        </div>
                        
                        <div className="relative flex-1 bg-gray-100 dark:bg-gray-900 group">
                            <Cropper
                                image={tempFile}
                                crop={crop}
                                zoom={zoom}
                                rotation={rotation}
                                aspect={aspectRatio}
                                onCropChange={setCrop}
                                onZoomChange={setZoom}
                                onRotationChange={setRotation}
                                onCropComplete={onCropComplete}
                            />
                        </div>

                        <div className="p-8 space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 mb-2">التقريب (Zoom)</label>
                                    <input 
                                        type="range" value={zoom} min={1} max={3} step={0.1} 
                                        onChange={(e) => setZoom(e.target.value)} 
                                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-violet-600" 
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 mb-2">التدوير (Rotation)</label>
                                    <input 
                                        type="range" value={rotation} min={0} max={360} step={1} 
                                        onChange={(e) => setRotation(e.target.value)} 
                                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-violet-600" 
                                    />
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <button 
                                    onClick={handleSave}
                                    className="flex-1 bg-violet-600 hover:bg-violet-700 text-white font-bold py-4 rounded-2xl shadow-xl shadow-violet-500/20 transition-all transform hover:-translate-y-0.5 active:scale-95"
                                >
                                    حفظ التعديلات ✅
                                </button>
                                <button 
                                    onClick={() => setShowEditor(false)}
                                    className="px-8 border-2 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 font-bold rounded-2xl hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                                >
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
