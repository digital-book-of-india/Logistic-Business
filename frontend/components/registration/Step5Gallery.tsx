
import React, { useState } from "react";
import { motion } from "framer-motion";
import { ImageIcon, Upload, X, FileText, CheckCircle2, Plus, Loader2 } from "lucide-react";
import { Label } from "@/components/ui/label";
import { RegistrationFormData, Language } from "./types";
import { compressImage } from "./imagePersistence";
import { toast } from "sonner";

interface Step5GalleryProps {
    formData: RegistrationFormData;
    language: Language;
    t: (key: string) => any;
    coverImage: File | null;
    setCoverImage: (file: File | null) => void;
    galleryImages: File[];
    setGalleryImages: (files: File[]) => void;
    catalogImages: File[];
    setCatalogImages: (files: File[]) => void;
    handleImageError: (e: any) => void;
}

const Step5Gallery: React.FC<Step5GalleryProps> = ({
    formData, language, t, coverImage, setCoverImage, galleryImages, setGalleryImages, catalogImages, setCatalogImages, handleImageError
}) => {
    const [isCoverLoading, setIsCoverLoading] = useState(false);
    const [isGalleryLoading, setIsGalleryLoading] = useState(false);
    const [isCatalogLoading, setIsCatalogLoading] = useState(false);

    const handleCoverChange = async (file: File) => {
        setIsCoverLoading(true);
        try {
            const compressed = await compressImage(file);
            setCoverImage(compressed);
        } catch (e) {
            toast.error("Failed to process image");
        } finally {
            setIsCoverLoading(false);
        }
    };

    const handleGalleryChange = async (files: File[]) => {
        setIsGalleryLoading(true);
        try {
            const compressedFiles = await Promise.all(files.map(f => compressImage(f)));
            setGalleryImages([...galleryImages, ...compressedFiles].slice(0, 10));
        } catch (e) {
            toast.error("Failed to process some images");
        } finally {
            setIsGalleryLoading(false);
        }
    };

    const handleCatalogChange = async (files: File[]) => {
        setIsCatalogLoading(true);
        try {
            const compressedFiles = await Promise.all(files.map(f => compressImage(f)));
            setCatalogImages([...catalogImages, ...compressedFiles].slice(0, 20));
        } catch (e) {
            toast.error("Failed to process some images");
        } finally {
            setIsCatalogLoading(false);
        }
    };

    return (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
            <div className="flex items-center gap-3 mb-8">
                <ImageIcon className="text-primary w-8 h-8" />
                <h2 className="text-2xl font-bold text-white pr-24 sm:pr-0">{t('stepTitles.gallery')}</h2>
            </div>
            
            <div className="space-y-6">
                {/* Cover Image */}
                <div className="grid gap-2">
                    <Label className="text-white/70">{t('labels.coverImage')} <span className="text-red-500">*</span></Label>
                    <div className="relative h-40 sm:h-52 w-full rounded-2xl border-2 border-dashed border-white/10 overflow-hidden group hover:border-primary/50 transition-all">
                        {isCoverLoading ? (
                            <div className="flex flex-col items-center justify-center w-full h-full bg-white/5"><Loader2 className="w-8 h-8 text-primary animate-spin" /><span className="text-[10px] text-white/40 uppercase mt-2">Processing...</span></div>
                        ) : coverImage ? (
                            <>
                                <img src={URL.createObjectURL(coverImage)} alt="Cover" className="w-full h-full object-cover" onError={handleImageError} />
                                <button type="button" onClick={() => setCoverImage(null)} className="absolute top-4 right-4 p-2 bg-red-500 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"><X size={16} /></button>
                            </>
                        ) : (
                            <label className="flex flex-col items-center justify-center w-full h-full cursor-pointer hover:bg-white/5 transition-colors">
                                <Upload className="w-8 h-8 text-white/20 mb-2" />
                                <span className="text-sm font-bold text-white/40 uppercase tracking-widest">{t('uploadPhoto')}</span>
                                <input type="file" className="hidden" accept="image/*" onChange={(e) => e.target.files?.[0] && handleCoverChange(e.target.files[0])} required />
                            </label>
                        )}
                    </div>
                </div>

                {/* Gallery */}
                <div className={`grid gap-2 relative ${!coverImage ? 'opacity-40 grayscale pointer-events-none' : ''}`}>
                    {!coverImage && (
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 bg-slate-900/90 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 shadow-xl whitespace-nowrap">
                            <p className="text-[10px] font-bold text-primary uppercase tracking-widest flex items-center gap-2">Upload Store Front Photo First</p>
                        </div>
                    )}
                    <Label className="text-white/70">{t('labels.galleryUploads')} <span className="text-white/30 text-[10px] uppercase ml-2">(Max 10)</span></Label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                        {galleryImages.map((file, idx) => (
                            <div key={idx} className="relative aspect-square rounded-xl border border-white/10 overflow-hidden group">
                                <img src={URL.createObjectURL(file)} alt={`Gallery ${idx}`} className="w-full h-full object-cover" />
                                <button type="button" onClick={() => setGalleryImages(galleryImages.filter((_, i) => i !== idx))} className="absolute top-2 right-2 p-1 bg-red-500 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"><X size={12} /></button>
                            </div>
                        ))}
                        {isGalleryLoading ? (
                            <div className="aspect-square rounded-xl border-2 border-dashed border-white/10 flex items-center justify-center bg-white/5"><Loader2 className="w-6 h-6 text-primary animate-spin" /></div>
                        ) : galleryImages.length < 10 && (
                            <label className="aspect-square rounded-xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 hover:border-primary/50 transition-all">
                                <Plus className="w-6 h-6 text-white/20" />
                                <input type="file" className="hidden" accept="image/*" multiple onChange={(e) => {
                                    const files = Array.from(e.target.files || []);
                                    handleGalleryChange(files);
                                }} />
                            </label>
                        )}
                    </div>
                </div>

                {/* Catalog (Images instead of PDF) */}
                <div className={`grid gap-2 relative ${!coverImage ? 'opacity-40 grayscale pointer-events-none' : ''}`}>
                    <Label className="text-white/70">{t('labels.uploadCatalog')} <span className="text-white/30 text-[10px] uppercase ml-2">(Max 20 Images)</span></Label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                        {catalogImages.map((file, idx) => (
                            <div key={idx} className="relative aspect-square rounded-xl border border-white/10 overflow-hidden group">
                                <img src={URL.createObjectURL(file)} alt={`Catalog ${idx}`} className="w-full h-full object-cover" />
                                <button type="button" onClick={() => setCatalogImages(catalogImages.filter((_, i) => i !== idx))} className="absolute top-2 right-2 p-1 bg-red-500 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"><X size={12} /></button>
                            </div>
                        ))}
                        {isCatalogLoading ? (
                            <div className="aspect-square rounded-xl border-2 border-dashed border-white/10 flex items-center justify-center bg-white/5"><Loader2 className="w-6 h-6 text-primary animate-spin" /></div>
                        ) : catalogImages.length < 20 && (
                            <label className="aspect-square rounded-xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 hover:border-primary/50 transition-all">
                                <Plus className="w-6 h-6 text-white/20" />
                                <input type="file" className="hidden" accept="image/*" multiple onChange={(e) => {
                                    const files = Array.from(e.target.files || []);
                                    handleCatalogChange(files);
                                }} />
                            </label>
                        )}
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default Step5Gallery;

