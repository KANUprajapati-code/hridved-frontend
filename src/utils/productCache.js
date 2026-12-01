import api, { getImageUrl } from './api';

const PRODUCT_CACHE_PREFIX = 'hridved_product_';
const memoryProductCache = new Map();
const inFlightPrefetches = new Map();

export const seedProductPreview = (product) => {
    if (!product?._id) return;
    const existing = memoryProductCache.get(product._id);
    // Keep richer full payload if we already have description & reviews cached
    if (existing && existing.description && Array.isArray(existing.reviews)) {
        return;
    }
    memoryProductCache.set(product._id, { ...existing, ...product });
};

export const getCachedProduct = (id) => {
    if (!id) return null;
    if (memoryProductCache.has(id)) {
        return memoryProductCache.get(id);
    }
    try {
        const raw = sessionStorage.getItem(`${PRODUCT_CACHE_PREFIX}${id}`);
        if (raw) {
            const parsed = JSON.parse(raw);
            memoryProductCache.set(id, parsed);
            return parsed;
        }
    } catch {
        // ignore storage errors
    }
    return null;
};

export const setCachedProduct = (product) => {
    if (!product?._id) return;
    memoryProductCache.set(product._id, product);
    try {
        sessionStorage.setItem(`${PRODUCT_CACHE_PREFIX}${product._id}`, JSON.stringify(product));
    } catch {
        // ignore quota errors
    }
};

export const fetchProductFast = async (id, { bypassCache = false } = {}) => {
    if (!id) return null;

    if (!bypassCache && inFlightPrefetches.has(id)) {
        return inFlightPrefetches.get(id);
    }

    const url = bypassCache ? `/products/${id}?noCache=true&t=${Date.now()}` : `/products/${id}`;
    const promise = api.get(url)
        .then(({ data }) => {
            if (data?._id) {
                setCachedProduct(data);
            }
            return data;
        })
        .finally(() => {
            inFlightPrefetches.delete(id);
        });

    if (!bypassCache) {
        inFlightPrefetches.set(id, promise);
    }
    return promise;
};

export const prefetchProductDetail = (id, previewProduct = null) => {
    if (!id || typeof window === 'undefined') return;
    try {
        import('../pages/ProductPage');
    } catch {
        // ignore chunk prefetch error
    }
    if (previewProduct) {
        seedProductPreview(previewProduct);
        if (previewProduct.image) {
            const img = new Image();
            img.src = getImageUrl(previewProduct.image);
        }
    }
    const cached = getCachedProduct(id);
    if (!cached || !cached.description) {
        fetchProductFast(id).catch(() => {});
    }
};
