import api from './api';

let razorpayScriptPromise = null;
let razorpayKeyPromise = null;
let cachedRazorpayKey = null;
let hasPrefetchedRoutes = false;

export const loadRazorpayScript = () => {
    if (typeof window === 'undefined') return Promise.resolve(false);
    if (window.Razorpay) return Promise.resolve(true);

    if (!razorpayScriptPromise) {
        razorpayScriptPromise = new Promise((resolve) => {
            const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
            if (existing) {
                existing.addEventListener('load', () => resolve(true));
                existing.addEventListener('error', () => {
                    razorpayScriptPromise = null;
                    resolve(false);
                });
                return;
            }
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.async = true;
            script.onload = () => resolve(true);
            script.onerror = () => {
                razorpayScriptPromise = null;
                resolve(false);
            };
            document.body.appendChild(script);
        });
    }
    return razorpayScriptPromise;
};

export const getCachedRazorpayKey = async () => {
    if (cachedRazorpayKey) return cachedRazorpayKey;
    if (!razorpayKeyPromise) {
        razorpayKeyPromise = api.get('/razorpay/key')
            .then(({ data }) => {
                if (data?.success && data?.key) {
                    cachedRazorpayKey = data.key;
                    return data.key;
                }
                razorpayKeyPromise = null;
                return null;
            })
            .catch(() => {
                razorpayKeyPromise = null;
                return null;
            });
    }
    return razorpayKeyPromise;
};

export const prefetchCheckoutAssets = () => {
    if (typeof window === 'undefined') return;
    if (!hasPrefetchedRoutes) {
        hasPrefetchedRoutes = true;
        try {
            import('../pages/CheckoutAddressPage');
            import('../pages/CheckoutPaymentPage');
            import('../pages/CheckoutSuccessPage');
        } catch {
            // ignore route chunk prefetch error
        }
    }
    loadRazorpayScript();
    getCachedRazorpayKey();
};
