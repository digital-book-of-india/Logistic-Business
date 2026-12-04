/**
 * Utility for encrypted localStorage persistence
 * Uses Base64 encoding as a simple layer of obfuscation
 */

export const encryptData = (data: string): string => {
    try {
        return btoa(encodeURIComponent(data));
    } catch (e) {
        return data;
    }
};

export const decryptData = (data: string | null): string | null => {
    if (!data) return null;
    try {
        return decodeURIComponent(atob(data));
    } catch (e) {
        return data;
    }
};

export const setEncryptedItem = (key: string, value: any) => {
    if (typeof window === 'undefined') return;
    const stringValue = typeof value === 'string' ? value : JSON.stringify(value);
    localStorage.setItem(key, encryptData(stringValue));
};

export const getDecryptedItem = (key: string): string | null => {
    if (typeof window === 'undefined') return null;
    const encrypted = localStorage.getItem(key);
    return decryptData(encrypted);
};

export const getDecryptedJSON = <T>(key: string): T | null => {
    const decrypted = getDecryptedItem(key);
    if (!decrypted) return null;
    try {
        return JSON.parse(decrypted) as T;
    } catch (e) {
        return null;
    }
};

export const removeEncryptedItem = (key: string) => {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(key);
};
