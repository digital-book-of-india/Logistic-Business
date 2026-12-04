"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { usePathname } from 'next/navigation';
import { getDecryptedItem, removeEncryptedItem } from '@/lib/storage';
import { toast } from 'sonner';

interface CartItem {
    _id: string;
    name: string;
    price: number;
    quantity: number;
    image?: string;
    partnerId: string;
    restaurantName?: string;
    isVeg?: boolean;
    prepTime?: number;
}

interface CartContextType {
    cart: CartItem[];
    addToCart: (item: any) => void;
    removeFromCart: (id: string) => void;
    updateQuantity: (id: string, delta: number) => void;
    clearCart: () => void;
    total: number;
    isHydrated: boolean;
    currentRestaurantId: string | null;
    currentRestaurantName: string | null;
    isLoggedIn: boolean;
    isAuthLoading: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const pathname = usePathname();
    const [cart, setCart] = useState<CartItem[]>([]);
    const [isHydrated, setIsHydrated] = useState(false);
    const [userId, setUserId] = useState<string | null>(null);
    const [isCartLoaded, setIsCartLoaded] = useState(false);
    const [isAuthLoading, setIsAuthLoading] = useState(true);

    // Get Backend URLs
    const FOOD_API = process.env.NEXT_PUBLIC_FOOD_API_URL || "http://localhost:3004/api";
    const AUTH_API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3002/api";

    const [isLoggedIn, setIsLoggedIn] = useState(false);

    // 1. Identification & User Loading
    useEffect(() => {
        const checkUser = async () => {
            // No cached session anywhere on this browser — skip the auth network
            // calls entirely for anonymous visitors instead of firing requests that
            // are guaranteed to 401 (shows up as a console/network error regardless
            // of the .catch() below, since a non-2xx response isn't a fetch() rejection).
            if (!localStorage.getItem('dbi_cached_user') && !localStorage.getItem('dbi_has_session')) {
                setUserId(null);
                setIsLoggedIn(false);
                setIsAuthLoading(false);
                return;
            }
            try {
                // Fetch both concurrently to speed up authentication checks
                const [userRes, businessRes] = await Promise.all([
                    fetch(`${AUTH_API}/auth/me`, { credentials: 'include' })
                        .then(res => res.json())
                        .catch(() => ({ success: false })),
                    fetch(`${AUTH_API}/business/me`, { credentials: 'include' })
                        .then(res => res.json())
                        .catch(() => ({ success: false }))
                ]);

                // Try User first
                if (userRes && userRes.success) {
                    setUserId(userRes.data._id);
                    setIsLoggedIn(true);
                    setIsAuthLoading(false);
                    return;
                }

                // Try Business if user fails
                if (businessRes && businessRes.success) {
                    setUserId(businessRes.data._id);
                    setIsLoggedIn(true);
                    setIsAuthLoading(false);
                    return;
                }

                // If both fail
                setUserId(null);
                setIsLoggedIn(false);
                setCart([]);
                setIsCartLoaded(false);
            } catch (err) {
                setUserId(null);
                setIsLoggedIn(false);
            } finally {
                setIsAuthLoading(false);
            }
        };

        if (isHydrated) {
            checkUser();
        }
    }, [isHydrated, AUTH_API, pathname]);

    // 2. Persistence (Local Only - Food DB Sync is disabled)
    useEffect(() => {
        const savedCart = localStorage.getItem('dbi_cart');
        if (savedCart) {
            try {
                setCart(JSON.parse(savedCart));
            } catch (e) {
                
            }
        }
        setIsHydrated(true);
    }, []);

    useEffect(() => {
        if (isHydrated) {
            localStorage.setItem('dbi_cart', JSON.stringify(cart));
            // Cloud sync for cart is currently disabled per user request
        }
    }, [cart, isHydrated, userId]);

    const currentRestaurantId = cart.length > 0 ? cart[0].partnerId : null;
    const currentRestaurantName = cart.length > 0 ? (cart[0].restaurantName || null) : null;

    const addToCart = useCallback((item: any) => {
        setCart(prev => {
            const existing = prev.find(i => i._id === item._id && i.partnerId === item.partnerId);
            if (existing) {
                return prev.map(i => (i._id === item._id && i.partnerId === item.partnerId) ? { ...i, quantity: i.quantity + 1 } : i);
            }
            return [...prev, { ...item, quantity: 1 }];
        });

        // Helpful toast about multi-restaurant session
        const hasOtherRestaurant = cart.some(i => i.partnerId !== item.partnerId);
        if (hasOtherRestaurant) {
            toast.info(`Multi-Restaurant Order`, {
                description: `Adding items from ${item.restaurantName || 'another restaurant'}. Check review screen for details.`,
                icon: '🛍️'
            });
        }
    }, [cart]);

    const removeFromCart = useCallback((id: string) => {
        setCart(prev => prev.filter(i => i._id !== id));
    }, []);

    const updateQuantity = useCallback((id: string, delta: number) => {
        setCart(prev => prev.map(i => {
            if (i._id === id) {
                const newQty = Math.max(0, i.quantity + delta);
                return { ...i, quantity: newQty };
            }
            return i;
        }).filter(i => i.quantity > 0));
    }, []);

    const clearCart = useCallback(() => setCart([]), []);

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const value = useMemo(() => ({
        cart, addToCart, removeFromCart, updateQuantity, clearCart,
        total, isHydrated, currentRestaurantId, currentRestaurantName,
        isLoggedIn: !!userId,
        isAuthLoading
    }), [
        cart, addToCart, removeFromCart, updateQuantity, clearCart,
        total, isHydrated, currentRestaurantId, currentRestaurantName,
        userId, isAuthLoading
    ]);

    return (
        <CartContext.Provider value={value}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) throw new Error("useCart must be used within a CartProvider");
    return context;
};
