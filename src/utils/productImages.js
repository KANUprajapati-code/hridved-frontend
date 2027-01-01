export const CATALOG_PRODUCT_IMAGES = {
    '69999d3f601a51e1407f45cc': '/images/products/suvarnaprashan-drops.jpg',
    '6a6f398909573e7d35166f11': '/images/products/rosemary-hairoil.jpg',
    '6af1b08b74469a7580a31a1a': '/images/products/shilajit-resin.jpg',
    '69fd692130cab6ef7b6aa937': '/images/products/suvarnaprashan-avleh.jpg',
    '69cdf52c56ef619b1b58e15f': '/images/products/joint-rollon.jpg',
    '6999a65886b406f10ee6ce3b': '/images/products/kumkumadi-tailam.jpg',
};

export const getCatalogProductImage = (productOrId) => {
    const id = typeof productOrId === 'string'
        ? productOrId
        : productOrId?._id || productOrId?.product || productOrId?.id || '';
    return CATALOG_PRODUCT_IMAGES[id] || '';
};

export const getResponsiveProductImage = (product, { mobile = false } = {}) => {
    if (!product) return '';
    const catalog = getCatalogProductImage(product);
    if (catalog) return catalog;
    if (mobile && product.imageMobile) return product.imageMobile;
    if (!mobile && product.imageDesktop) return product.imageDesktop;
    return product.imageDesktop || product.imageMobile || product.image || '';
};

export const isMobileViewport = () => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(max-width: 1023px)').matches;
};
