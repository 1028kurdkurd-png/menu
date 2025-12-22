
import React, { useEffect, useState, useRef } from 'react';
import { Upload, X, Trash2, Check, Image as ImageIcon, Loader } from 'lucide-react';
import { dbService, StoredImage } from '../../services/db';
import { TranslationStrings } from '../../types';

interface MediaLibraryProps {
    onSelect?: (image: StoredImage) => void;
    onClose?: () => void;
    className?: string;
    isModal?: boolean;
    t?: TranslationStrings;
}

const MediaLibrary: React.FC<MediaLibraryProps> = ({ onSelect, onClose, className = '', isModal = false, t }) => {
    const [images, setImages] = useState<StoredImage[]>([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        loadImages();
    }, []);

    const loadImages = async () => {
        try {
            const imgs = await dbService.getAllImages();
            setImages(imgs);
        } catch (error) {
            console.error('Failed to load images', error);
            alert(t?.uploadFailed || 'Failed to load images');
        } finally {
            setLoading(false);
        }
    };

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setUploading(true);
            try {
                const newImage = await dbService.saveImage(file);
                setImages(prev => [newImage, ...prev]);
            } catch (error) {
                console.error('Upload failed', error);
                alert(t?.uploadFailed || 'Upload failed');
            } finally {
                setUploading(false);
                if (fileInputRef.current) fileInputRef.current.value = '';
            }
        }
    };

    const handleDelete = async (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        if (!confirm(t?.deleteConfirm || 'Are you sure you want to delete this image?')) return;

        try {
            await dbService.deleteImage(id);
            setImages(prev => prev.filter(img => img.id !== id));
        } catch (error) {
            console.error('Delete failed', error);
            alert(t?.deleteFailed || 'Delete failed');
        }
    };

    return (
        <div className={`flex flex-col h-full bg-white ${className} ${isModal ? 'p-6' : ''}`}>
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-black text-[#231f20] flex items-center gap-3">
                    <ImageIcon className="text-[#c68a53]" /> {t?.mediaLibrary || "Media Library"}
                </h3>
                <div className="flex gap-3">
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        className="flex items-center gap-2 bg-[#231f20] text-[#c68a53] px-4 py-2 rounded-xl font-bold hover:bg-black transition-colors"
                        disabled={uploading}
                    >
                        {uploading ? <Loader className="animate-spin" size={18} /> : <Upload size={18} />}
                        {t?.uploadNew || "Upload New"}
                    </button>
                    <input
                        type="file"
                        ref={fileInputRef}
                        className="hidden"
                        accept="image/*"
                        onChange={handleFileSelect}
                    />
                    {isModal && onClose && (
                        <button onClick={onClose} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 text-gray-500">
                            <X size={20} />
                        </button>
                    )}
                </div>
            </div>

            <div className="flex-1 overflow-y-auto min-h-[300px] bg-gray-50 rounded-2xl p-4 border border-gray-100">
                {loading ? (
                    <div className="flex items-center justify-center h-full text-gray-400">{t?.loading || "Loading library..."}</div>
                ) : images.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-gray-300 gap-4">
                        <ImageIcon size={48} />
                        <p className="font-bold">{t?.noImages || "No images found"}</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                        {images.map(img => (
                            <div
                                key={img.id}
                                onClick={() => onSelect?.(img)}
                                className={`group relative aspect-square bg-white rounded-xl overflow-hidden shadow-sm border-2 border-transparent hover:border-[#c68a53] cursor-pointer transition-all ${isModal ? 'active:scale-95' : ''}`}
                            >
                                <img src={img.data} alt="Stored" className="w-full h-full object-cover" />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                    {onSelect && (
                                        <span className="bg-[#c68a53] text-white p-2 rounded-full"><Check size={16} /></span>
                                    )}
                                    <button
                                        onClick={(e) => handleDelete(e, img.id)}
                                        className="bg-red-500 text-white p-2 rounded-full hover:bg-red-600"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                                <div className="absolute bottom-0 left-0 right-0 bg-white/90 p-1 text-[10px] font-mono truncate text-center">
                                    {new Date(img.createdAt).toLocaleDateString()}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MediaLibrary;
