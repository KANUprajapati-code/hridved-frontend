export const getResponsiveProductImage = (product, { mobile = false } = {}) => {
    if (!product) return '';
    if (mobile && product.imageMobile) return product.imageMobile;
    if (!mobile && product.imageDesktop) return product.imageDesktop;
    return product.imageDesktop || product.imageMobile || product.image || '';
};

export const isMobileViewport = () => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(max-width: 1023px)').matches;
};
