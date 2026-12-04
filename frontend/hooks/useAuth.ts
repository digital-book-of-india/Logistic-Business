import { useState, useEffect } from 'react';
import { getDecryptedJSON } from '@/lib/storage';

export type UserType = 'regular' | 'business';

export interface AuthState {
    user: any | null;
    type: UserType | null;
    isLoggedIn: boolean;
    loading: boolean;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL;

export function useAuth() {
    const [auth, setAuth] = useState<AuthState>({
        user: null,
        type: null,
        isLoggedIn: false,
        loading: true
    });

    useEffect(() => {
        const checkAuth = async () => {
            // First check local storage for immediate UI (optional, but good for speed)
            const businessUser = getDecryptedJSON<any>('businessUser');
            const regularUser = getDecryptedJSON<any>('regularUser');

            if (businessUser) {
                setAuth(prev => ({ ...prev, user: businessUser, type: 'business', isLoggedIn: true }));
            } else if (regularUser) {
                setAuth(prev => ({ ...prev, user: regularUser, type: 'regular', isLoggedIn: true }));
            } else if (
                // Login now stores a session flag (and the Navbar a cached user), not the old
                // businessUser / regularUser records, so that counts as "maybe logged in" too.
                localStorage.getItem('dbi_has_session') ||
                localStorage.getItem('dbi_cached_user')
            ) {
                // verified with the server just below
            } else {
                // No local session record at all — skip the /auth/me round trip.
                // For a guest with no cookie, the server can only say "not logged
                // in" anyway, and it would do so via a 401, which the browser
                // console always logs as a network error regardless of how the
                // app handles the response. Not calling it at all is the only way
                // to avoid that log for the common anonymous-visitor case.
                setAuth({ user: null, type: null, isLoggedIn: false, loading: false });
                return;
            }

            // A local session record exists — verify it with the server so a
            // stale or tampered localStorage value can't be trusted blindly.
            try {
                const res = await fetch(`${API_BASE}/auth/me`, {
                    credentials: 'include'
                });
                const data = await res.json();
                
                if (data.success && data.data) {
                    const user = data.data;
                    const isBusiness = !!(user.businessName || user.officialEmailAddress);
                    setAuth({
                        user,
                        type: isBusiness ? 'business' : 'regular',
                        isLoggedIn: true,
                        loading: false
                    });
                } else {
                    setAuth({
                        user: null,
                        type: null,
                        isLoggedIn: false,
                        loading: false
                    });
                }
            } catch (err) {
                // If fetch fails, we fall back to what we had or guest mode
                setAuth(prev => ({ ...prev, loading: false }));
            }
        };

        checkAuth();
        
        // Optional: Listen for storage changes
        window.addEventListener('storage', checkAuth);
        return () => window.removeEventListener('storage', checkAuth);
    }, []);

    return auth;
}
