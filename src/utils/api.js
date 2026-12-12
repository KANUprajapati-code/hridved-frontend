import axios from 'axios';

const CACHE_SCHEMA_VERSION = '2026-12-12-v2';

// Automatically clear stale pre-update storefront caches once when browser loads new deploy
if (typeof window !== 'undefined') {
    try {
        const currentVer = localStorage.getItem('hridved_cache_version');
        if (currentVer !== CACHE_SCHEMA_VERSION) {
            [
                'hridved_cached_content',
                'hridved_cached_bestsellers',
                'hridved_cached_shop_products',
                'hridved_cached_categories',
                'hridved_cached_tips',
            ].forEach((k) => localStorage.removeItem(k));
            localStorage.setItem('hridved_cache_version', CACHE_SCHEMA_VERSION);
        }
    } catch {
        // ignore storage restrictions
    }
}

const isHostedProduction = () => {
    if (typeof window === 'undefined') return false;
    const host = window.location.hostname || '';
    return host === 'hridved.in' || host.endsWith('.hridved.in') || host.endsWith('.vercel.app');
};

// Always use same-origin /api rewrite on hridved.in & Vercel domains so Safari ITP,
// CORS preflights, and *.vercel.app ISP connection resets never block API calls.
const api = axios.create({
    baseURL: isHostedProduction() ? '/api' : (import.meta.env.VITE_API_URL || '/api'),
    withCredentials: true,
});

// Add a request interceptor to attach JWT from localStorage
api.interceptors.request.use(
    (config) => {
        try {
            const token = localStorage.getItem('jwtToken');
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        } catch {
            // ignore storage restriction
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export const getImageUrl = (url) => {
    if (!url) return url;
    if (url.startsWith('http') || url.startsWith('data:')) return url;
    if (isHostedProduction()) {
        return url.startsWith('/') ? url : `/${url}`;
    }
    const baseURL = import.meta.env.VITE_API_URL || '';
    if (baseURL.endsWith('/api')) {
        const rootURL = baseURL.replace('/api', '');
        return `${rootURL}${url.startsWith('/') ? '' : '/'}${url}`;
    }
    return `${baseURL}${url.startsWith('/') ? '' : '/'}${url}`;
};

export default api;
