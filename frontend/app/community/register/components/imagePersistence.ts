
export const saveImageToDB = async (key: string, file: File | null) => {
    if (!file) {
        localStorage.removeItem(`temp_img_${key}`);
        return;
    }

    try {
        let processedFile = file;
        // Only compress if it's an image
        if (file.type.startsWith('image/')) {
            try {
                processedFile = await compressImage(file, 800, 0.6);
            } catch (err) {
                console.warn("Failed to compress image, using original", err);
            }
        }
        
        const reader = new FileReader();
        reader.readAsDataURL(processedFile);
        reader.onload = () => {
            const base64 = reader.result as string;
            try {
                localStorage.setItem(`temp_img_${key}`, base64);
            } catch (e) {
                console.warn("File too large for localStorage");
            }
        };
    } catch (e) {
        console.error("Error saving file to persistence", e);
    }
};

export const saveImagesToDB = async (key: string, files: File[]) => {
    try {
        const base64s = await Promise.all(files.map(async (file) => {
            const compressedFile = await compressImage(file, 800, 0.6);
            return new Promise<string>((resolve) => {
                const reader = new FileReader();
                reader.readAsDataURL(compressedFile);
                reader.onload = () => resolve(reader.result as string);
            });
        }));
        localStorage.setItem(`temp_imgs_${key}`, JSON.stringify(base64s));
    } catch (e) {
        console.warn("Images still too large for localStorage even after compression", e);
    }
};

export const loadFileFromBase64 = (base64: string, filename: string): File => {
    const arr = base64.split(',');
    const mime = arr[0].match(/:(.*?);/)![1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
        u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, { type: mime });
};

export const compressImage = (file: File, maxWidth = 1200, quality = 0.7): Promise<File> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
            const img = new Image();
            img.src = event.target?.result as string;
            img.onload = () => {
                const canvas = document.createElement('canvas');
                let width = img.width;
                let height = img.height;

                if (width > maxWidth) {
                    height = (maxWidth / width) * height;
                    width = maxWidth;
                }

                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx?.drawImage(img, 0, 0, width, height);

                canvas.toBlob((blob) => {
                    if (blob) {
                        const compressedFile = new File([blob], file.name, {
                            type: 'image/jpeg',
                            lastModified: Date.now(),
                        });
                        resolve(compressedFile);
                    } else {
                        reject(new Error("Canvas to Blob failed"));
                    }
                }, 'image/jpeg', quality);
            };
            img.onerror = reject;
        };
        reader.onerror = reject;
    });
};
