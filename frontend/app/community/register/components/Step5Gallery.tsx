




import React, { useState } from "react";
import { motion } from "framer-motion";
import { ImageIcon, Upload, X, Plus, Loader2 } from "lucide-react";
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
  fieldErrors: Record<string, string | null>;
}

const Step5Gallery: React.FC<Step5GalleryProps> = ({
  formData,
  language,
  t,
  coverImage,
  setCoverImage,
  galleryImages,
  setGalleryImages,
  catalogImages,
  setCatalogImages,
  handleImageError,
  fieldErrors,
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
      const compressedFiles = await Promise.all(files.map((f) => compressImage(f)));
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
      const compressedFiles = await Promise.all(files.map((f) => compressImage(f)));
      setCatalogImages([...catalogImages, ...compressedFiles].slice(0, 20));
    } catch (e) {
      toast.error("Failed to process some images");
    } finally {
      setIsCatalogLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="w-11 h-11 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0 shadow-xs">
          <ImageIcon className="text-blue-600 w-6 h-6" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight pr-24 sm:pr-0">
          {t("stepTitles.gallery")}
        </h2>
      </div>

      <div className="space-y-6">
        {/* Cover Image */}
        <div className="grid gap-2">
          <Label className="text-slate-900 text-xs sm:text-sm font-black uppercase tracking-wider">
            {t("labels.coverImage")} <span className="text-red-500">*</span>
          </Label>
          <div className="relative h-44 sm:h-56 w-full rounded-2xl border-2 border-dashed border-slate-300 overflow-hidden group hover:border-blue-600 hover:bg-blue-50/20 transition-all bg-slate-50">
            {isCoverLoading ? (
              <div className="flex flex-col items-center justify-center w-full h-full bg-white">
                <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
                <span className="text-xs text-slate-600 font-bold uppercase mt-2">
                  Processing...
                </span>
              </div>
            ) : coverImage ? (
              <>
                <img
                  src={URL.createObjectURL(coverImage)}
                  alt="Cover"
                  className="w-full h-full object-cover"
                  onError={handleImageError}
                />
                <button
                  type="button"
                  onClick={() => setCoverImage(null)}
                  className="absolute top-4 right-4 p-2 bg-red-600 hover:bg-red-700 rounded-full text-white shadow-md opacity-0 group-hover:opacity-100 transition-all cursor-pointer active:scale-95"
                >
                  <X size={18} strokeWidth={2.5} />
                </button>
              </>
            ) : (
              <label className="flex flex-col items-center justify-center w-full h-full cursor-pointer hover:bg-blue-50/40 transition-colors">
                <Upload className="w-9 h-9 text-blue-600 mb-2" />
                <span className="text-sm font-black text-slate-800 uppercase tracking-wider">
                  {t("uploadPhoto")}
                </span>
                <span className="text-xs text-slate-500 font-semibold mt-1">
                  Fleet, warehouse, or primary business photo
                </span>
                <input
                  type="file"
                  className="hidden"
                  accept="image/*"
                  onChange={(e) =>
                    e.target.files?.[0] && handleCoverChange(e.target.files[0])
                  }
                  required
                />
              </label>
            )}
          </div>
          {fieldErrors.coverImage && (
            <p className="text-red-600 text-xs mt-1 ml-1 font-bold">
              {fieldErrors.coverImage}
            </p>
          )}
        </div>

        {/* Gallery */}
        <div
          className={`grid gap-2 relative ${
            !coverImage ? "opacity-50 grayscale pointer-events-none" : ""
          }`}
        >
          {!coverImage && (
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 bg-white/95 backdrop-blur-md px-5 py-2.5 rounded-full border-2 border-slate-300 shadow-xl whitespace-nowrap">
              <p className="text-xs font-black text-blue-700 uppercase tracking-wider flex items-center gap-2">
                Upload Primary Business Photo First
              </p>
            </div>
          )}
          <Label className="text-slate-900 text-xs sm:text-sm font-black uppercase tracking-wider">
            {t("labels.galleryUploads")}{" "}
            <span className="text-slate-500 text-xs font-bold uppercase ml-2">
              (Max 10)
            </span>
          </Label>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {galleryImages.map((file, idx) => (
              <div
                key={idx}
                className="relative aspect-square rounded-2xl border-2 border-slate-200 overflow-hidden group shadow-xs"
              >
                <img
                  src={URL.createObjectURL(file)}
                  alt={`Gallery ${idx}`}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() =>
                    setGalleryImages(galleryImages.filter((_, i) => i !== idx))
                  }
                  className="absolute top-2 right-2 p-1.5 bg-red-600 hover:bg-red-700 rounded-full text-white shadow-md opacity-0 group-hover:opacity-100 transition-all cursor-pointer active:scale-95"
                >
                  <X size={14} strokeWidth={2.5} />
                </button>
              </div>
            ))}
            {isGalleryLoading ? (
              <div className="aspect-square rounded-2xl border-2 border-dashed border-slate-300 flex items-center justify-center bg-slate-50">
                <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
              </div>
            ) : (
              galleryImages.length < 10 && (
                <label className="aspect-square rounded-2xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center cursor-pointer bg-slate-50 hover:bg-blue-50/50 hover:border-blue-600 transition-all group">
                  <Plus className="w-7 h-7 text-blue-600 group-hover:scale-110 transition-transform stroke-[2.5]" />
                  <span className="text-[10px] text-slate-600 font-bold uppercase tracking-wider mt-1">
                    Add Photo
                  </span>
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    multiple
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []);
                      handleGalleryChange(files);
                    }}
                  />
                </label>
              )
            )}
          </div>
        </div>

        {/* Catalog (Images instead of PDF) */}
        <div
          className={`grid gap-2 relative ${
            !coverImage ? "opacity-50 grayscale pointer-events-none" : ""
          }`}
        >
          <Label className="text-slate-900 text-xs sm:text-sm font-black uppercase tracking-wider">
            {t("labels.uploadCatalog")}{" "}
            <span className="text-slate-500 text-xs font-bold uppercase ml-2">
              (Max 20 Images)
            </span>
          </Label>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {catalogImages.map((file, idx) => (
              <div
                key={idx}
                className="relative aspect-square rounded-2xl border-2 border-slate-200 overflow-hidden group shadow-xs"
              >
                <img
                  src={URL.createObjectURL(file)}
                  alt={`Catalog ${idx}`}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() =>
                    setCatalogImages(catalogImages.filter((_, i) => i !== idx))
                  }
                  className="absolute top-2 right-2 p-1.5 bg-red-600 hover:bg-red-700 rounded-full text-white shadow-md opacity-0 group-hover:opacity-100 transition-all cursor-pointer active:scale-95"
                >
                  <X size={14} strokeWidth={2.5} />
                </button>
              </div>
            ))}
            {isCatalogLoading ? (
              <div className="aspect-square rounded-2xl border-2 border-dashed border-slate-300 flex items-center justify-center bg-slate-50">
                <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
              </div>
            ) : (
              catalogImages.length < 20 && (
                <label className="aspect-square rounded-2xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center cursor-pointer bg-slate-50 hover:bg-blue-50/50 hover:border-blue-600 transition-all group">
                  <Plus className="w-7 h-7 text-blue-600 group-hover:scale-110 transition-transform stroke-[2.5]" />
                  <span className="text-[10px] text-slate-600 font-bold uppercase tracking-wider mt-1">
                    Add Catalog
                  </span>
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    multiple
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []);
                      handleCatalogChange(files);
                    }}
                  />
                </label>
              )
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Step5Gallery;