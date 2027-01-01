import { useState, useEffect, useMemo, useRef, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api, { getImageUrl } from '../utils/api';
import { compressImage } from '../utils/imageCompression';
import {
    Star, AlertCircle, Heart, Share2, Camera, X, FlaskConical, RotateCcw, Truck, BadgeCheck, Banknote, MapPin, Lock, Tag
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { ToastContext } from '../context/ToastContext';
import PincodeShippingCheck from '../components/PincodeShippingCheck';
import AnimatedPage from '../components/AnimatedPage';
import { useFlyingElement } from '../hooks/useFlyingElement';
import SEO from '../components/SEO';
import WhatsAppOrderModal from '../components/WhatsAppOrderModal';
import BulkEnquiryModal from '../components/BulkEnquiryModal';
import { trackLeadEvent } from '../utils/tracking';
import { trackWebsiteEvent } from '../utils/websiteAnalytics';
import { prefetchCheckoutAssets } from '../utils/checkoutPrefetch';
import { getCachedProduct, fetchProductFast, asProductList, readCachedJson } from '../utils/productCache';
import ProductScrollZoom from '../components/ProductScrollZoom';
import { getResponsiveProductImage, isMobileViewport } from '../utils/productImages';
import { useSiteContent } from '../context/SiteContentContext';
import { parseFromBrand, getProductDescriptionMedia } from '../utils/storefrontSections';

const getInitialCachedProductById = (targetId) => {
    const direct = getCachedProduct(targetId);
    if (direct) return direct;
    try {
        for (const key of ['hridved_cached_bestsellers', 'hridved_cached_shop_products']) {
            const list = asProductList(readCachedJson(key, []));
            const found = list.find((p) => p?._id === targetId);
            if (found) return found;
        }
    } catch {
        // ignore storage errors
    }
    return null;
};

const getInitialRelatedFromCache = (targetId, category) => {
    try {
        for (const key of ['hridved_cached_shop_products', 'hridved_cached_bestsellers']) {
            const list = asProductList(readCachedJson(key, []));
            const matches = list.filter((p) => p?._id && p._id !== targetId && (!category || p.category === category));
            if (matches.length > 0) return matches.slice(0, 4);
        }
    } catch {
        // ignore
    }
    return [];
};

const formatInr = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`;

const packLabel = (variant) => {
    if (variant?.id === 'single') return '1 Pack';
    if (variant?.id === 'twin') return '2 Pack';
    if (variant?.id === 'triple') return '3 Pack';
    return variant?.shortName || variant?.name || 'Pack';
};

const ProductPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [product, setProduct] = useState(() => getInitialCachedProductById(id));
    const [relatedProducts, setRelatedProducts] = useState(() => {
        const cached = getInitialCachedProductById(id);
        return getInitialRelatedFromCache(id, cached?.category);
    });
    const [loading, setLoading] = useState(() => !getInitialCachedProductById(id));
    const [reviewLoading, setReviewLoading] = useState(false);
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');
    const [reviewImages, setReviewImages] = useState([]);
    const [uploadingReviewImages, setUploadingReviewImages] = useState(false);
    const [activeReviewLightboxUrl, setActiveReviewLightboxUrl] = useState(null);
    const [qty, setQty] = useState(1);
    const [selectedVariantId, setSelectedVariantId] = useState('single');
    const [isWhatsAppModalOpen, setIsWhatsAppModalOpen] = useState(false);
    const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
    const [isAddedState, setIsAddedState] = useState(false);
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);
    const [fbtSelectedIds, setFbtSelectedIds] = useState([]);

    const { addToCart, openCartDrawer, shippingConfig } = useCart();
    const { text, content } = useSiteContent();
    const { user, openAuthModal } = useAuth();
    const { isInWishlist, toggleWishlist } = useWishlist();
    const isWishlisted = isInWishlist(product?._id);
    const { addToast } = useContext(ToastContext) || {};
    const { animateAddToCart } = useFlyingElement();
    const imageRef = useRef(null);

    const fetchProduct = async ({ silent = false, bypassCache = false } = {}) => {
        try {
            if (!silent) setLoading(true);
            const data = await fetchProductFast(id, { bypassCache });
            if (data) {
                setProduct(data);
            }
            setLoading(false);

            const cachedRel = getInitialRelatedFromCache(id, data?.category);
            if (cachedRel.length > 0 && relatedProducts.length === 0) {
                setRelatedProducts(cachedRel);
            }

            try {
                const { data: allProductsData } = await api.get(
                    `/products?category=${encodeURIComponent(data?.category || '')}&pageSize=5`
                );
                const productsList = allProductsData.products || allProductsData || [];
                const filtered = productsList
                    .filter((p) => p._id !== data?._id)
                    .slice(0, 4);
                if (filtered.length > 0) {
                    setRelatedProducts(filtered);
                }
            } catch (err) {
                console.debug('Related products fetch skipped', err);
            }
        } catch (error) {
            console.error('Error fetching product', error);
            setLoading(false);
        }
    };

    useEffect(() => {
        const cached = getInitialCachedProductById(id);
        if (cached) {
            setProduct(cached);
            setRelatedProducts(getInitialRelatedFromCache(id, cached.category));
            setLoading(false);
        } else {
            setProduct(null);
            setRelatedProducts([]);
            setLoading(true);
        }
        setSelectedVariantId('single');
        setSelectedImageIndex(0);
        fetchProduct({ silent: Boolean(cached) });
        window.scrollTo(0, 0);
    }, [id]);

    useEffect(() => {
        if (product?._id) {
            trackWebsiteEvent('view_item', {
                productId: product._id,
                product: product,
                name: product.name,
                price: Number(product.price) || 0,
                category: product.category,
            });
        }
    }, [product?._id]);

    useEffect(() => {
        if (!product?._id) return;
        setFbtSelectedIds([product._id, ...relatedProducts.slice(0, 2).map((item) => item._id)]);
    }, [product?._id, relatedProducts]);

    const variants = useMemo(() => {
        if (!product) return [];
        if (product.variants && Array.isArray(product.variants) && product.variants.length > 0) {
            return product.variants.map((v) => {
                const vPrice = Number(v.price) || 0;
                const vMrp = Number(v.mrp) || vPrice;
                const vSavings = vMrp > vPrice ? vMrp - vPrice : 0;
                const vDiscountPct = vMrp > vPrice ? Math.round(((vMrp - vPrice) / vMrp) * 100) : 0;
                const short = v.id === 'single' ? '1 Pack (15ml)' : v.id === 'twin' ? '2 Pack (2x15ml)' : v.id === 'triple' ? '3 Pack (3x15ml)' : (v.shortName || v.name);
                return {
                    id: v.id,
                    name: v.name,
                    shortName: short,
                    multiplier: v.multiplier || (v.id === 'triple' ? 3 : v.id === 'twin' ? 2 : 1),
                    price: vPrice,
                    mrp: vMrp,
                    sku: v.sku || `${product.sku || 'HRV'}-${v.id}`,
                    stock: v.stock ?? Math.floor((product.countInStock || 100) / (v.multiplier || 1)),
                    badge: `${vDiscountPct}% OFF`,
                    savings: vSavings,
                    discountPct: vDiscountPct,
                };
            });
        }

        const baseMrp = Number(product.mrp) || 999;
        const baseStock = Number(product.countInStock) || 0;
        const idSuffix = (product._id || '').slice(-6).toUpperCase();
        const packSizeLabel = product.packSize ? ` (${product.packSize})` : '';

        const singlePrice = product.price && Number(product.price) < baseMrp ? Number(product.price) : Math.round(baseMrp * 0.95);
        const singleSavings = baseMrp - singlePrice;
        const singleDiscountPct = Math.round((singleSavings / baseMrp) * 100);

        const twinMrp = baseMrp * 2;
        const twinPrice = Math.round(twinMrp * 0.90);
        const twinSavings = twinMrp - twinPrice;
        const twinDiscountPct = 10;

        const tripleMrp = baseMrp * 3;
        const triplePrice = Math.round(tripleMrp * 0.85);
        const tripleSavings = tripleMrp - triplePrice;
        const tripleDiscountPct = 15;

        return [
            {
                id: 'single',
                name: `Standard Pack${packSizeLabel}`,
                shortName: '1 Pack (15ml)',
                multiplier: 1,
                price: singlePrice,
                mrp: baseMrp,
                sku: product.sku || `HRV-${idSuffix}-1PK`,
                stock: baseStock,
                badge: `${singleDiscountPct}% OFF`,
                savings: singleSavings,
                discountPct: singleDiscountPct,
            },
            {
                id: 'twin',
                name: `Double Value Pack (2x ${product.packSize || '15ml'})`,
                shortName: '2 Pack (2x15ml)',
                multiplier: 2,
                price: twinPrice,
                mrp: twinMrp,
                sku: `${product.sku || `HRV-${idSuffix}`}-2PK`,
                stock: Math.floor(baseStock / 2),
                badge: '10% OFF',
                savings: twinSavings,
                discountPct: twinDiscountPct,
            },
            {
                id: 'triple',
                name: `3-Month Treatment Course (3x ${product.packSize || '15ml'})`,
                shortName: '3 Pack (3x15ml)',
                multiplier: 3,
                price: triplePrice,
                mrp: tripleMrp,
                sku: `${product.sku || `HRV-${idSuffix}`}-3PK`,
                stock: Math.floor(baseStock / 3),
                badge: '15% OFF',
                savings: tripleSavings,
                discountPct: tripleDiscountPct,
            },
        ];
    }, [product]);

    const activeVariant = useMemo(() => {
        if (!variants || variants.length === 0) {
            const vPrice = Number(product?.price) || 949;
            const vMrp = Number(product?.mrp) || 999;
            const vSavings = vMrp > vPrice ? vMrp - vPrice : 0;
            const vDiscountPct = vMrp > vPrice ? Math.round(((vMrp - vPrice) / vMrp) * 100) : 0;
            return {
                id: 'single',
                name: 'Standard Pack',
                shortName: '1 Pack (15ml)',
                price: vPrice,
                mrp: vMrp,
                sku: product?.sku || `HRV-${(product?._id || '').slice(-6).toUpperCase()}-1PK`,
                stock: product?.countInStock || 0,
                savings: vSavings,
                discountPct: vDiscountPct,
            };
        }
        return variants.find(v => v.id === selectedVariantId) || variants[0];
    }, [variants, selectedVariantId, product]);

    const galleryImages = useMemo(() => {
        if (!product) return [];
        const primary = getResponsiveProductImage(product, { mobile: isMobileViewport() }) || product.image;
        const extraImages = Array.isArray(product.images) ? product.images : [];
        const list = [primary, ...extraImages]
            .filter(Boolean)
            .map((src) => getImageUrl(src));
        return [...new Set(list)];
    }, [product]);

    const handleVariantChange = (variantId) => {
        setSelectedVariantId(variantId);
        const target = variants.find(v => v.id === variantId);
        if (target && target.stock > 0 && qty > target.stock) {
            setQty(target.stock);
        }
    };

    const handleShare = () => {
        if (navigator.share) {
            navigator.share({
                title: product.name,
                text: product.description,
                url: window.location.href,
            }).catch(() => {});
        } else {
            navigator.clipboard.writeText(window.location.href);
            if (addToast) addToast('Product link copied to clipboard!', 'success');
        }
    };

    const handleCustomerReviewImageUpload = async (e) => {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;

        const remaining = Math.max(0, 3 - reviewImages.length);
        const chosen = files.slice(0, remaining);
        if (chosen.length === 0) {
            if (addToast) addToast('You can upload up to 3 photos per review', 'error');
            return;
        }

        try {
            setUploadingReviewImages(true);
            const formData = new FormData();
            for (const file of chosen) {
                const compressed = await compressImage(file, { quality: 0.72, maxWidth: 1000 });
                formData.append('images', compressed);
            }
            const { data } = await api.post('/upload/multiple', formData);
            const urls = Array.isArray(data) ? data : [data];
            setReviewImages((prev) => [...prev, ...urls.filter(Boolean)].slice(0, 3));
        } catch {
            if (addToast) addToast('Photo upload failed, please try a smaller image', 'error');
        } finally {
            setUploadingReviewImages(false);
            e.target.value = '';
        }
    };

    const submitReviewHandler = async (e) => {
        e.preventDefault();
        if (rating === 0) {
            if (addToast) addToast('Please select a star rating', 'error');
            return;
        }

        try {
            setReviewLoading(true);
            await api.post(`/products/${id}/reviews`, { rating, comment, images: reviewImages });
            if (addToast) addToast('Review submitted successfully!', 'success');
            setRating(5);
            setComment('');
            setReviewImages([]);
            fetchProduct({ silent: true, bypassCache: true });
        } catch (error) {
            if (addToast) addToast(error.response?.data?.message || 'Failed to submit review', 'error');
        } finally {
            setReviewLoading(false);
        }
    };

    const getCartPayload = () => {
        const isSingle = activeVariant.id === 'single';
        return {
            ...product,
            name: isSingle ? product.name : `${product.name} (${activeVariant.shortName})`,
            price: activeVariant.price,
            mrp: activeVariant.mrp,
            sku: activeVariant.sku,
            variantId: activeVariant.id,
            selectedVariant: activeVariant.shortName || activeVariant.name,
            countInStock: activeVariant.stock,
        };
    };

    const handleAddToCart = () => {
        const item = getCartPayload();
        const cartIcon = document.getElementById(window.innerWidth >= 1024 ? 'cart-icon-container-desktop' : 'cart-icon-container');
        const imageNode = document.querySelector(window.innerWidth >= 1024 ? '[data-pdp="desktop"]' : '[data-pdp="mobile"]');
        if (imageNode) {
            animateAddToCart(imageNode, cartIcon, getResponsiveProductImage(product) || product.image);
        }

        setIsAddedState(true);
        setTimeout(() => setIsAddedState(false), 1500);

        addToCart(item, qty);
        trackLeadEvent({ actionType: 'add_to_cart', product: item });
        if (addToast) addToast(`Added ${item.name} (x${qty}) to cart!`, 'success');
        if (openCartDrawer) openCartDrawer();
    };

    const handleBuyNow = () => {
        prefetchCheckoutAssets();
        const item = getCartPayload();
        addToCart(item, qty);
        trackLeadEvent({ actionType: 'buy_now', product: item });
        navigate('/checkout/address');
    };

    const fbtItems = product ? [product, ...relatedProducts.slice(0, 2)] : [];
    const fbtTotal = fbtItems
        .filter((item) => fbtSelectedIds.includes(item._id))
        .reduce((sum, item) => sum + (item._id === product?._id ? Number(activeVariant.price) || Number(item.price) || 0 : Number(item.price) || 0), 0);

    const handleAddFbtToCart = () => {
        fbtItems.forEach((item) => {
            if (!fbtSelectedIds.includes(item._id)) return;
            if (item._id === product._id) {
                addToCart(getCartPayload(), 1);
            } else {
                addToCart(item, 1);
            }
        });
        if (openCartDrawer) openCartDrawer();
    };

    if (loading) {
        return (
            <div className="bg-[#FDFBF7] min-h-screen px-4 py-4 animate-pulse pdp-stitch">
                <div className="max-w-[720px] lg:max-w-7xl mx-auto flex flex-col gap-4">
                    <div className="h-4 bg-[#E6E1D5] rounded w-32"></div>
                    <div className="h-12 bg-[#E6E1D5] rounded w-full"></div>
                    <div className="aspect-square bg-[#E6E1D5] rounded-xl w-full"></div>
                    <div className="h-10 bg-[#E6E1D5] rounded w-40"></div>
                    <div className="h-28 bg-[#E6E1D5] rounded-xl w-full"></div>
                </div>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="min-h-screen bg-[#FDFBF7] flex flex-col items-center justify-center p-6 text-center pdp-stitch">
                <AlertCircle size={48} className="text-secondary mb-4" />
                <h2 className="text-[26px] leading-8 font-headline text-primary mb-2">Formulation Not Found</h2>
                <p className="text-[#414844] mb-6 max-w-md text-sm">The remedy you are looking for may have been archived or is temporarily out of catalogue.</p>
                <Link to="/shop" className="px-6 py-2.5 bg-primary text-white font-semibold rounded-full">
                    Return to Shop
                </Link>
            </div>
        );
    }

    const isOutOfStock = activeVariant.stock === 0;
    const hasGenuineReviews = Boolean(product.numReviews && product.numReviews > 0);
    const ratingValue = Number(product.rating) || 0;
    const reviewCount = Number(product.numReviews) || 0;
    const monthlySold = Number(product.monthlySoldCount) || 0;
    const selectedImage = galleryImages[selectedImageIndex] || galleryImages[0] || getImageUrl(product.image);
    const fromBrand = parseFromBrand(content?.fromTheBrand);
    const descriptionMedia = getProductDescriptionMedia(product, content);
    const descriptionImage = descriptionMedia.descriptionImage
        ? getImageUrl(descriptionMedia.descriptionImage)
        : selectedImage;
    const descriptionSideImage = descriptionMedia.descriptionSideImage
        ? getImageUrl(descriptionMedia.descriptionSideImage)
        : '/images/redesign/product/image_3.png';
    const descriptionBannerImage = descriptionMedia.descriptionBannerImage
        ? getImageUrl(descriptionMedia.descriptionBannerImage)
        : '/images/redesign/product/image_2.png';
    const batchLabel = product.sku || activeVariant.sku || `HRV-${(product._id || '').slice(-6).toUpperCase()}`;
    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + 4);
    const deliveryLabel = deliveryDate.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
    const threshold = Number(shippingConfig?.freeShippingThreshold) || 999;
    const fee = Number(shippingConfig?.shippingFee) || 50;
    const isFreeDelivery = shippingConfig?.isFreeShipping || fee === 0 || activeVariant.price >= threshold;
    const qtyMax = Math.max(1, Math.min(activeVariant.stock || 1, 10));
    const howToUseText = product.howToUse || '2–6 drops daily';
    const descriptionHeadline = /suv[ae]?rna|swarna/i.test(product.name || '')
        ? "India's 1st 24K Swarna Bhasma Drops"
        : product.name;
    const descriptionSub = product.description
        ? product.description.slice(0, 140)
        : 'Prepared with classical Ayurvedic botanicals and authentic carriers.';
    const packMlMatch = String(product.packSize || activeVariant.shortName || '').match(/(\d+)\s*ml/i);
    const packMl = packMlMatch ? Number(packMlMatch[1]) * (activeVariant.multiplier || 1) : 0;
    const unitPriceLabel = packMl > 0 ? `(${formatInr((activeVariant.price / packMl).toFixed(2))} / ml)` : '';
    const aboutBullets = [
        product.description,
        product.ingredients,
        product.howToUse,
        ...(Array.isArray(product.keyIngredients) ? product.keyIngredients.map((herb) => `Contains ${herb}`) : []),
    ].filter(Boolean).slice(0, 4);
    const reviewList = Array.isArray(product.reviews) ? product.reviews : [];
    const starBuckets = [5, 4, 3, 2, 1].map((star) => {
        const count = reviewList.filter((rev) => Math.round(Number(rev.rating) || 0) === star).length;
        const pct = reviewList.length ? Math.round((count / reviewList.length) * 100) : 0;
        return { star, pct };
    });
    const desktopDeliveryLabel = deliveryDate.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' });

    const productBreadcrumbs = [
        { name: 'Home', path: '/' },
        { name: 'Apothecary', path: '/shop' },
        { name: product.category || 'Ayurvedic Formulations', path: `/shop?category=${encodeURIComponent(product.category || '')}` },
        { name: product.name, path: `/product/${product._id}` }
    ];

    return (
        <AnimatedPage>
            <SEO
                title={`${product.name} | Hridved Authentic Ayurveda`}
                description={product.description}
                ogImage={getResponsiveProductImage(product) || product.image}
                ogType="product"
                product={product}
                breadcrumbs={productBreadcrumbs}
            />

            <div className="bg-[#FDFBF7] min-h-screen pdp-stitch text-[#111827]">
                <main className="lg:hidden max-w-[720px] mx-auto px-3 sm:px-4 py-3 sm:py-4 flex flex-col gap-4 sm:gap-6">
                    <section className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between gap-2">
                            <Link to="/shop" className="text-[12px] leading-[14px] font-semibold tracking-[0.3px] text-primary">
                                Visit HRIDVED Store
                            </Link>
                            {(hasGenuineReviews || ratingValue > 0) && (
                                <a href="#verified-customer-reviews" className="flex items-center gap-1">
                                    <span className="text-[12px] leading-[14px] font-semibold tabular-nums">{ratingValue.toFixed(1)}</span>
                                    <Star size={14} className="text-secondary fill-current" />
                                    <span className="text-[12px] leading-[18px] text-primary tabular-nums">({reviewCount.toLocaleString('en-IN')})</span>
                                </a>
                            )}
                        </div>

                        <h1 className="font-headline text-[20px] leading-7 font-semibold text-[#111827]">
                            {product.name}
                        </h1>

                        <div className="flex flex-wrap items-center gap-2">
                            {(product.isBestseller || product.category) && (
                                <span className="px-2 py-0.5 rounded-[6px] bg-[#0A4D0D] text-white text-[12px] leading-[14px] font-semibold">
                                    {product.isBestseller ? "Hridved's Choice" : product.category}
                                </span>
                            )}
                            {monthlySold > 0 && (
                                <span className="text-[12px] leading-[18px] text-[#414844]">
                                    {monthlySold.toLocaleString('en-IN')}+ bought in past month
                                </span>
                            )}
                            <span className="px-2 py-0.5 rounded-full bg-primary/10 border border-primary/20 font-mono text-[12px] leading-4 font-medium tracking-[0.3px] text-primary">
                                Batch {batchLabel}
                            </span>
                        </div>
                    </section>

                    <section className="flex flex-col gap-3" ref={imageRef} data-pdp="mobile">
                        <div className="relative rounded-xl bg-white border border-[#C9CECA] p-3">
                            {product.isBestseller && (
                                <span className="absolute top-3 left-3 z-10 px-2.5 py-0.5 rounded-md bg-[#F4E3B2] text-[#3B2A03] text-[12px] leading-[14px] font-semibold">
                                    #1 Best Seller
                                </span>
                            )}
                            <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
                                <button
                                    type="button"
                                    onClick={handleShare}
                                    className="w-8 h-8 rounded-full bg-white/90 border border-[#C9CECA] text-[#414844] flex items-center justify-center"
                                    aria-label="Share Product"
                                >
                                    <Share2 size={14} />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => toggleWishlist(product)}
                                    className={`w-8 h-8 rounded-full bg-white/90 border border-[#C9CECA] flex items-center justify-center ${isWishlisted ? 'text-rose-600' : 'text-[#414844]'}`}
                                    aria-label={isWishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'}
                                >
                                    <Heart size={14} fill={isWishlisted ? 'currentColor' : 'none'} />
                                </button>
                            </div>
                            <ProductScrollZoom
                                src={selectedImage}
                                alt={product.name}
                                className="w-full aspect-square rounded-lg"
                            />
                        </div>
                        {galleryImages.length > 1 && (
                            <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                                {galleryImages.map((src, index) => (
                                    <button
                                        key={`${src}-${index}`}
                                        type="button"
                                        onClick={() => setSelectedImageIndex(index)}
                                        className={`w-16 h-16 rounded-lg bg-white p-1 shrink-0 ${
                                            selectedImageIndex === index
                                                ? 'border-2 border-primary'
                                                : 'border border-[#C9CECA]'
                                        }`}
                                    >
                                        <img src={src} alt={`${product.name} ${index + 1}`} className="w-full h-full object-cover rounded-sm" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </section>

                    <section className="flex flex-col gap-4 pb-5 border-b border-[#C9CECA]">
                        <div className="flex flex-col gap-1">
                            <div className="flex items-baseline gap-2">
                                {activeVariant.discountPct > 0 && (
                                    <span className="font-headline text-[26px] leading-8 font-semibold text-[#8C6812] tabular-nums">
                                        -{activeVariant.discountPct}%
                                    </span>
                                )}
                                <span className="font-headline text-[26px] leading-8 font-semibold text-[#111827] tabular-nums">
                                    {formatInr(activeVariant.price)}
                                </span>
                            </div>
                            <div className="flex items-center gap-2 flex-wrap">
                                {activeVariant.mrp > activeVariant.price && (
                                    <>
                                        <span className="text-[12px] leading-[18px] text-[#414844]">M.R.P.:</span>
                                        <span className="text-[12px] leading-[18px] text-[#414844] line-through tabular-nums">
                                            {formatInr(activeVariant.mrp)}
                                        </span>
                                    </>
                                )}
                                <span className="text-[12px] leading-[18px] text-[#111827]">• Inclusive of all taxes</span>
                            </div>
                        </div>

                        <div className="flex flex-col gap-2">
                            <span className="text-[12px] leading-4 font-semibold tracking-[0.25px] text-[#111827]">{text('productSelectPack')}</span>
                            <div className={`grid gap-2 ${variants.length >= 3 ? 'grid-cols-3' : variants.length === 2 ? 'grid-cols-2' : 'grid-cols-1'}`}>
                                {variants.map((variant) => {
                                    const isSelected = variant.id === selectedVariantId;
                                    return (
                                        <button
                                            key={variant.id}
                                            type="button"
                                            onClick={() => handleVariantChange(variant.id)}
                                            className={`rounded-lg p-2.5 text-left flex flex-col gap-0.5 ${
                                                isSelected
                                                    ? 'border-2 border-primary bg-[#F5F2EB]'
                                                    : 'border border-[#C9CECA] bg-white'
                                            }`}
                                        >
                                            <span className="text-[12px] leading-[14px] font-semibold text-[#111827]">{packLabel(variant)}</span>
                                            <span className={`text-[12px] leading-4 font-semibold tabular-nums ${isSelected ? 'text-primary' : 'text-[#111827]'}`}>
                                                {formatInr(variant.price)}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="rounded-xl border border-[#C9CECA] bg-white p-4 flex flex-col gap-3">
                            <p className="text-[12px] leading-[18px] text-[#111827]">
                                <span className="font-semibold text-primary">
                                    {isFreeDelivery ? `FREE delivery ${deliveryLabel}` : `Delivery ₹${fee} • FREE on ₹${threshold}+`}
                                </span>
                                {' '}• {isOutOfStock ? 'Out of stock' : 'In stock'}
                            </p>
                            <div className="flex items-center gap-2">
                                <label htmlFor="pdp-qty" className="text-[12px] leading-[14px] font-semibold text-[#111827]">Qty:</label>
                                <select
                                    id="pdp-qty"
                                    value={qty}
                                    disabled={isOutOfStock}
                                    onChange={(e) => setQty(Number(e.target.value) || 1)}
                                    className="flex-1 rounded-lg border border-[#C9CECA] bg-[#F5F2EB] px-3 py-1.5 text-[12px] leading-[14px] font-semibold text-[#111827] focus:border-primary focus:outline-none"
                                >
                                    {Array.from({ length: qtyMax }, (_, i) => i + 1).map((value) => (
                                        <option key={value} value={value}>{value}</option>
                                    ))}
                                </select>
                            </div>
                            <button
                                type="button"
                                onClick={handleAddToCart}
                                disabled={isOutOfStock}
                                className="w-full py-3 rounded-full bg-secondary text-primary text-[14px] leading-5 font-semibold tracking-[0.15px] disabled:opacity-50"
                            >
                                {isAddedState ? text('productAdded') : text('productAddToCart')}
                            </button>
                            <button
                                type="button"
                                onClick={handleBuyNow}
                                disabled={isOutOfStock}
                                className="w-full py-3 rounded-full bg-primary text-white text-center text-[14px] leading-5 font-semibold tracking-[0.15px] disabled:opacity-50"
                            >
                                {text('productBuyNow')}
                            </button>
                            {isAddedState && (
                                <p className="text-[12px] leading-[14px] font-semibold text-primary text-center">Added to Cart!</p>
                            )}
                            <PincodeShippingCheck productPrice={activeVariant.price} />
                        </div>
                    </section>

                    {fromBrand.isVisible && (
                    <section className="flex flex-col gap-3">
                        <div className="flex items-center justify-between">
                            <h2 className="font-headline text-[26px] leading-8 font-semibold text-[#111827]">{fromBrand.title}</h2>
                            <span className="text-[12px] leading-[14px] font-semibold text-primary">{fromBrand.swipeHint}</span>
                        </div>
                        <div className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory">
                            {fromBrand.mobileCards.map((card, idx) => (
                                <article key={`${card.title}-${idx}`} className="w-64 shrink-0 snap-start rounded-xl bg-white border border-[#C9CECA] overflow-hidden flex flex-col">
                                    <div className="w-full aspect-[16/10] bg-[#F5F2EB] overflow-hidden">
                                        <img src={getImageUrl(card.image)} alt={card.title} className="w-full h-full object-cover" />
                                    </div>
                                    <div className="p-3.5 flex flex-col gap-1.5 flex-1">
                                        <span className={`w-fit px-2 py-0.5 rounded-[6px] text-[12px] leading-[14px] font-semibold ${idx === 0 ? 'bg-[#111827] text-[#FDFBF7]' : 'bg-[#F4E3B2] text-[#3B2A03]'}`}>{card.badge}</span>
                                        <h3 className="text-[16px] leading-6 font-bold text-[#111827]">{card.title}</h3>
                                        <p className="text-[12px] leading-[18px] text-[#414844]">{card.description}</p>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </section>
                    )}

                    <section className="flex flex-col gap-3">
                        <h2 className="font-headline text-[26px] leading-8 font-semibold text-[#111827]">{text('productDescriptionTitle')}</h2>
                        <div className="rounded-xl overflow-hidden border border-[#C9CECA]">
                            <div className="bg-gradient-to-b from-[#F5F2EB] to-white p-5 flex flex-col gap-4">
                                <span className="text-[12px] leading-4 font-semibold tracking-[0.25px] text-[#414844]">
                                    {product.category ? `#1 ${product.category}` : '#1 Child Immunity Drops'}
                                </span>
                                <h3 className="font-headline text-[28px] leading-[34px] font-semibold text-[#111827]">
                                    {descriptionHeadline}
                                </h3>
                                <img
                                    src={descriptionImage}
                                    alt={product.name}
                                    className="w-full aspect-square object-cover rounded-lg border border-[#C9CECA]"
                                />
                                <div className="flex flex-col gap-1">
                                    <span className="font-headline text-[20px] leading-7 font-semibold text-[#111827]">
                                        2,000 year old process now Lab Purified
                                    </span>
                                    <p className="text-[12px] leading-[18px] text-[#414844] whitespace-pre-line">
                                        {product.ingredients || descriptionSub}
                                    </p>
                                </div>
                            </div>
                            <div className="bg-[#0A4D0D] text-white p-5 flex flex-col gap-3 border-t border-white/15">
                                <span className="w-fit px-3 py-0.5 rounded-full border border-white/40 text-[12px] leading-[14px] font-semibold">HOW TO USE</span>
                                <h3 className="font-headline text-[28px] leading-[34px] font-semibold text-white">Start seeing results in 60 days</h3>
                                <p className="font-headline text-[20px] leading-7 font-semibold text-secondary">{howToUseText}</p>
                                <p className="text-[12px] leading-[18px] text-white/85">
                                    Empty stomach every morning • Pure Gir cow ghee & wild honey base
                                </p>
                            </div>
                        </div>
                    </section>

                    <section id="verified-customer-reviews" className="flex flex-col gap-3 pb-6">
                        <h2 className="font-headline text-[26px] leading-8 font-semibold text-[#111827]">Customer reviews</h2>
                        <div className="flex items-center gap-2">
                            <span className="text-[14px] leading-5 font-semibold tabular-nums">
                                {hasGenuineReviews ? `${ratingValue.toFixed(1)} out of 5` : 'No ratings yet'}
                            </span>
                            {hasGenuineReviews && (
                                <span className="text-[12px] leading-[18px] text-[#414844] tabular-nums">
                                    • {reviewCount.toLocaleString('en-IN')} global ratings
                                </span>
                            )}
                        </div>

                        {product.reviews && product.reviews.length > 0 ? (
                            [...product.reviews]
                                .sort((a, b) => new Date(b.reviewDate || b.createdAt || 0) - new Date(a.reviewDate || a.createdAt || 0))
                                .map((rev) => (
                                    <article key={rev._id} className="rounded-xl bg-white border border-[#C9CECA] p-4 flex flex-col gap-2">
                                        <span className="text-[12px] leading-4 font-semibold text-[#111827]">
                                            {rev.name || 'Hridved Customer'}{rev.location ? ` • ${rev.location}` : ''}
                                        </span>
                                        <span className="text-[12px] leading-[14px] font-semibold text-[#8C6812]">
                                            {Number(rev.rating || 5).toFixed(1)} ★ • Verified Purchase
                                        </span>
                                        <p className="text-[12px] leading-[18px] text-[#111827]">{rev.comment}</p>
                                        {Array.isArray(rev.images) && rev.images.length > 0 && (
                                            <div className="flex flex-wrap gap-2">
                                                {rev.images.map((imgUrl, idx) => (
                                                    <button
                                                        key={idx}
                                                        type="button"
                                                        onClick={() => setActiveReviewLightboxUrl(getImageUrl(imgUrl))}
                                                        className="w-16 h-16 rounded-lg overflow-hidden border border-[#C9CECA] bg-white"
                                                    >
                                                        <img src={getImageUrl(imgUrl)} alt={`Review photo by ${rev.name || 'Customer'}`} className="w-full h-full object-cover" />
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </article>
                                ))
                        ) : (
                            <article className="rounded-xl bg-white border border-[#C9CECA] p-4">
                                <p className="text-[12px] leading-[18px] text-[#414844]">
                                    No customer reviews posted for this product yet. Share your experience after trying {product.name}.
                                </p>
                            </article>
                        )}

                        {user ? (
                            <form onSubmit={submitReviewHandler} className="rounded-xl bg-white border border-[#C9CECA] p-4 flex flex-col gap-3">
                                <h3 className="text-[16px] leading-6 font-bold">Write a Verified Review</h3>
                                <div className="flex gap-1.5">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            type="button"
                                            onClick={() => setRating(star)}
                                            className={rating >= star ? 'text-secondary' : 'text-gray-300'}
                                        >
                                            <Star size={22} fill={rating >= star ? 'currentColor' : 'none'} />
                                        </button>
                                    ))}
                                </div>
                                <textarea
                                    id="review-comment"
                                    rows="3"
                                    value={comment}
                                    onChange={(e) => setComment(e.target.value)}
                                    className="w-full px-3 py-2 bg-[#F5F2EB] border border-[#C9CECA] rounded-lg text-[12px] leading-[18px] focus:outline-none focus:border-primary"
                                    placeholder="Share your authentic experience with this formulation..."
                                    required
                                />
                                <div className="flex flex-wrap items-center gap-3">
                                    <input
                                        type="file"
                                        id="customer-review-photos"
                                        accept="image/*"
                                        multiple
                                        className="hidden"
                                        onChange={handleCustomerReviewImageUpload}
                                    />
                                    <label
                                        htmlFor="customer-review-photos"
                                        className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#F5F2EB] border border-[#C9CECA] rounded-lg text-[12px] font-semibold text-primary cursor-pointer"
                                    >
                                        <Camera size={14} />
                                        <span>{uploadingReviewImages ? 'Uploading...' : 'Upload Product Photo'}</span>
                                    </label>
                                    {reviewImages.map((imgUrl, idx) => (
                                        <div key={idx} className="relative w-12 h-12 rounded-lg overflow-hidden border border-[#C9CECA] bg-white">
                                            <img src={getImageUrl(imgUrl)} alt="Uploaded review preview" className="w-full h-full object-cover" />
                                            <button
                                                type="button"
                                                onClick={() => setReviewImages((prev) => prev.filter((_, i) => i !== idx))}
                                                className="absolute top-0.5 right-0.5 w-4 h-4 bg-red-600 text-white rounded-full flex items-center justify-center"
                                            >
                                                <X size={10} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                                <button
                                    type="submit"
                                    disabled={reviewLoading || uploadingReviewImages}
                                    className="w-full py-2.5 rounded-full bg-primary text-white text-[12px] font-semibold disabled:opacity-50"
                                >
                                    {reviewLoading ? 'Submitting...' : 'Submit Review'}
                                </button>
                            </form>
                        ) : (
                            <div className="rounded-xl bg-white border border-[#C9CECA] p-4 flex flex-col gap-3">
                                <p className="text-[12px] leading-[18px] text-[#414844]">Sign in to submit a verified review.</p>
                                <button
                                    type="button"
                                    onClick={() => openAuthModal({ title: 'Sign In to Review', description: 'Verify your phone number to submit a verified product review.' })}
                                    className="w-full py-2.5 rounded-full bg-primary text-white text-[12px] font-semibold"
                                >
                                    Sign In to Review
                                </button>
                            </div>
                        )}
                    </section>
                </main>

                <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-[#C9CECA] bg-white/95 backdrop-blur px-3 pt-2.5 pb-[max(10px,env(safe-area-inset-bottom))]">
                    <div className="mx-auto flex max-w-[720px] items-center gap-2">
                        <div className="flex items-center rounded-full border border-[#C9CECA] bg-[#F5F2EB] shrink-0">
                            <button
                                type="button"
                                aria-label="Decrease quantity"
                                disabled={isOutOfStock || qty <= 1}
                                onClick={() => setQty((value) => Math.max(1, value - 1))}
                                className="h-10 w-10 text-lg font-semibold text-primary disabled:opacity-40"
                            >
                                −
                            </button>
                            <span className="w-6 text-center text-sm font-semibold tabular-nums">{qty}</span>
                            <button
                                type="button"
                                aria-label="Increase quantity"
                                disabled={isOutOfStock || qty >= qtyMax}
                                onClick={() => setQty((value) => Math.min(qtyMax, value + 1))}
                                className="h-10 w-10 text-lg font-semibold text-primary disabled:opacity-40"
                            >
                                +
                            </button>
                        </div>
                        <button
                            type="button"
                            onClick={handleAddToCart}
                            disabled={isOutOfStock}
                            className="flex-1 h-11 rounded-full bg-primary text-white text-[13px] font-semibold disabled:opacity-50"
                        >
                            {isAddedState ? text('productAdded') : `${text('productAddToCart')} · ${formatInr(activeVariant.price)}`}
                        </button>
                    </div>
                </div>

                <main className="hidden lg:block max-w-7xl w-full mx-auto px-8 py-6">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[#414844]">
                            <Link to="/" className="text-[12px] leading-[18px] hover:text-primary hover:underline">Home</Link>
                            <span className="text-[12px]">›</span>
                            <Link to="/shop" className="text-[12px] leading-[18px] hover:text-primary hover:underline">Shop</Link>
                            <span className="text-[12px]">›</span>
                            <Link to={`/shop?category=${encodeURIComponent(product.category || '')}`} className="text-[12px] leading-[18px] hover:text-primary hover:underline">{product.category || 'Formulations'}</Link>
                            <span className="text-[12px]">›</span>
                            <span className="text-[12px] leading-[14px] font-semibold text-[#111827]">{product.name}</span>
                        </nav>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary font-mono text-[12px] leading-4">
                            <FlaskConical size={14} />
                            Batch {batchLabel} • Prantij Clinic Lab Tested
                        </span>
                    </div>

                    <section className="grid grid-cols-12 gap-8 items-start">
                        <div className="col-span-5 flex gap-3 sticky top-24" ref={imageRef} data-pdp="desktop">
                            <div className="flex flex-col gap-2.5 w-16 shrink-0" role="group" aria-label="Product image gallery">
                                {(galleryImages.length ? galleryImages : [selectedImage]).map((src, index) => (
                                    <button
                                        key={`desk-${src}-${index}`}
                                        type="button"
                                        onClick={() => setSelectedImageIndex(index)}
                                        className={`w-16 h-16 rounded-lg bg-white p-1 overflow-hidden ${selectedImageIndex === index ? 'border-2 border-primary' : 'border border-[#C9CECA] hover:border-primary'}`}
                                    >
                                        <img src={src} alt={`${product.name} ${index + 1}`} className="w-full h-full object-cover rounded-sm" />
                                    </button>
                                ))}
                            </div>
                            <div className="flex-1 flex flex-col gap-2">
                                <div className="relative rounded-xl bg-white border border-[#C9CECA] p-4 overflow-hidden">
                                    {product.isBestseller && (
                                        <span className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-md bg-[#F4E3B2] text-[#3B2A03] text-[12px] leading-[14px] font-semibold">#1 Best Seller</span>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => toggleWishlist(product)}
                                        aria-label="Save to wishlist"
                                        className={`absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-white/90 border border-[#C9CECA] flex items-center justify-center ${isWishlisted ? 'text-rose-600' : 'text-[#414844]'}`}
                                    >
                                        <Heart size={16} fill={isWishlisted ? 'currentColor' : 'none'} />
                                    </button>
                                    <ProductScrollZoom
                                        src={selectedImage}
                                        alt={product.name}
                                        className="w-full aspect-square rounded-lg"
                                    />
                                </div>
                                <p className="text-center text-[12px] leading-[18px] text-[#414844]">Scroll on the image to zoom. Click thumbnails to inspect packaging & usage</p>
                            </div>
                        </div>

                        <div className="col-span-4 flex flex-col gap-4">
                            <div className="flex flex-col gap-1.5 pb-3 border-b border-[#C9CECA]">
                                <Link to="/shop" className="text-[12px] leading-[14px] font-semibold text-primary hover:underline w-fit">Visit the HRIDVED AYURVEDA Store</Link>
                                <h1 className="font-headline text-[26px] leading-8 font-semibold text-[#111827]">{product.name}</h1>
                                <div className="flex flex-wrap items-center gap-2 pt-1">
                                    {(hasGenuineReviews || ratingValue > 0) && (
                                        <>
                                            <span className="text-[12px] leading-4 font-semibold tabular-nums">{ratingValue.toFixed(1)}</span>
                                            <div className="flex items-center text-secondary">
                                                {[...Array(5)].map((_, i) => (
                                                    <Star key={i} size={16} fill={i < Math.round(ratingValue) ? 'currentColor' : 'none'} />
                                                ))}
                                            </div>
                                            <a href="#customer-reviews" className="text-[12px] leading-[18px] text-primary hover:underline tabular-nums">{reviewCount.toLocaleString('en-IN')} ratings</a>
                                        </>
                                    )}
                                    {monthlySold > 0 && (
                                        <>
                                            <span className="text-[#717973]">|</span>
                                            <span className="text-[12px] leading-[18px] text-[#414844]">{monthlySold.toLocaleString('en-IN')}+ bought in past month</span>
                                        </>
                                    )}
                                </div>
                                {product.isBestseller && (
                                    <div className="flex items-center gap-2 pt-1">
                                        <span className="px-2.5 py-0.5 rounded-[6px] bg-[#0A4D0D] text-white text-[12px] leading-[14px] font-semibold">Hridved&apos;s Choice</span>
                                        <span className="text-[12px] leading-[18px] text-[#414844]">for {product.category || 'Ayurvedic formulations'}</span>
                                    </div>
                                )}
                            </div>

                            <div className="flex flex-col gap-1 pb-3 border-b border-[#C9CECA]">
                                <div className="flex items-baseline gap-2.5">
                                    {activeVariant.discountPct > 0 && (
                                        <span className="font-headline text-[26px] leading-8 font-semibold text-[#8C6812] tabular-nums">-{activeVariant.discountPct}%</span>
                                    )}
                                    <span className="font-headline text-[34px] leading-10 font-semibold tabular-nums">{formatInr(activeVariant.price)}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    {activeVariant.mrp > activeVariant.price && (
                                        <>
                                            <span className="text-[12px] leading-[18px] text-[#414844]">M.R.P.:</span>
                                            <span className="text-[12px] leading-[18px] text-[#414844] line-through tabular-nums">{formatInr(activeVariant.mrp)}</span>
                                        </>
                                    )}
                                    {unitPriceLabel && <span className="font-mono text-[12px] text-[#414844]">{unitPriceLabel}</span>}
                                </div>
                                <p className="text-[12px] leading-[18px]">Inclusive of all taxes • {isFreeDelivery ? 'Eligible for Free Delivery' : `Free Delivery on ₹${threshold}+`}</p>
                            </div>

                            <div className="flex flex-col gap-2 pb-3 border-b border-[#C9CECA]">
                                <div className="flex items-center gap-1.5">
                                    <Tag size={16} className="text-[#8C6812]" />
                                    <span className="text-[12px] leading-4 font-semibold">Offers</span>
                                </div>
                                <div className="grid grid-cols-2 gap-2.5">
                                    <div className="rounded-lg border border-[#C9CECA] bg-[#F5F2EB] p-3 flex flex-col gap-1">
                                        <span className="text-[12px] leading-[14px] font-semibold">Bank Offer</span>
                                        <p className="text-[12px] leading-[18px] text-[#414844]">UPI, RuPay and cards accepted at checkout</p>
                                    </div>
                                    <div className="rounded-lg border border-[#C9CECA] bg-[#F5F2EB] p-3 flex flex-col gap-1">
                                        <span className="text-[12px] leading-[14px] font-semibold">Bundle Save</span>
                                        <p className="text-[12px] leading-[18px] text-[#414844]">Save 15% on the 3-Pack treatment course</p>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-4 gap-2 py-2 border-b border-[#C9CECA] text-center">
                                {[
                                    { icon: RotateCcw, label: '7 Days Replacement' },
                                    { icon: Truck, label: 'Free Delivery' },
                                    { icon: BadgeCheck, label: 'Ayush GMP' },
                                    { icon: Banknote, label: 'Pay on Delivery' },
                                ].map((item) => (
                                    <div key={item.label} className="flex flex-col items-center gap-1">
                                        <span className="w-9 h-9 rounded-full bg-[#F5F2EB] flex items-center justify-center text-primary">
                                            <item.icon size={16} />
                                        </span>
                                        <span className="text-[12px] leading-[18px] text-primary">{item.label}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="flex flex-col gap-2 pb-3 border-b border-[#C9CECA]">
                                <div className="flex items-center gap-1.5">
                                    <span className="text-[12px] leading-[18px] text-[#414844]">Pack Size:</span>
                                    <span className="text-[12px] leading-4 font-semibold">{activeVariant.shortName || activeVariant.name}</span>
                                </div>
                                <div className={`grid gap-2 ${variants.length >= 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
                                    {variants.map((variant) => {
                                        const isSelected = variant.id === selectedVariantId;
                                        return (
                                            <button
                                                key={`desk-${variant.id}`}
                                                type="button"
                                                onClick={() => handleVariantChange(variant.id)}
                                                className={`rounded-lg p-2.5 text-left flex flex-col gap-0.5 ${isSelected ? 'border-2 border-primary bg-[#F5F2EB]' : 'border border-[#C9CECA] bg-white hover:border-primary'}`}
                                            >
                                                <span className="text-[12px] leading-[14px] font-semibold">{variant.shortName}</span>
                                                <span className={`text-[12px] leading-4 font-semibold tabular-nums ${isSelected ? 'text-primary' : 'text-[#111827]'}`}>{formatInr(variant.price)}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-y-1.5 gap-x-4 pb-3 border-b border-[#C9CECA]">
                                <span className="text-[12px] leading-[14px] font-semibold">Brand</span>
                                <span className="text-[12px] leading-[18px] text-[#414844]">HRIDVED AYURVEDA</span>
                                <span className="text-[12px] leading-[14px] font-semibold">Item Form</span>
                                <span className="text-[12px] leading-[18px] text-[#414844]">{product.category || 'Ayurvedic formulation'}</span>
                                <span className="text-[12px] leading-[14px] font-semibold">Age Range</span>
                                <span className="text-[12px] leading-[18px] text-[#414844]">{product.childAgeGuidance || 'As directed on pack'}</span>
                                <span className="text-[12px] leading-[14px] font-semibold">Net Quantity</span>
                                <span className="text-[12px] leading-[18px] text-[#414844]">{product.packSize || activeVariant.shortName}</span>
                            </div>

                            <div className="flex flex-col gap-2">
                                <h2 className="text-[14px] leading-5 font-semibold">About this item</h2>
                                <ul className="list-disc pl-5 flex flex-col gap-1.5 text-[12px] leading-[18px] text-[#414844]">
                                    {(aboutBullets.length ? aboutBullets : [descriptionSub]).map((bullet) => (
                                        <li key={bullet}>{bullet}</li>
                                    ))}
                                </ul>
                            </div>
                        </div>

                        <aside className="col-span-3 sticky top-24 rounded-xl border border-[#C9CECA] bg-white p-5 shadow-sm flex flex-col gap-3.5">
                            <div className="flex items-baseline gap-2">
                                <span className="font-headline text-[34px] leading-10 font-semibold tabular-nums">{formatInr(activeVariant.price)}</span>
                                <span className="text-[12px] leading-[18px] text-[#414844]">{isFreeDelivery ? 'FREE delivery' : `Delivery ₹${fee}`}</span>
                            </div>
                            <p className="text-[12px] leading-[18px]">
                                <span className="font-semibold text-primary">{isFreeDelivery ? `FREE delivery ${desktopDeliveryLabel}.` : `Delivery in 3–5 days.`}</span>
                            </p>
                            <div className="py-2 border-y border-[#C9CECA]">
                                <div className="flex items-center gap-1.5 text-primary mb-2">
                                    <MapPin size={16} />
                                    <span className="text-[12px] leading-[18px]">Check delivery PIN</span>
                                </div>
                                <PincodeShippingCheck productPrice={activeVariant.price} />
                            </div>
                            <span className="text-[14px] leading-5 font-semibold text-primary">{isOutOfStock ? 'Out of stock' : 'In stock'}</span>
                            <div className="grid grid-cols-2 gap-y-1 text-[#414844]">
                                <span className="text-[12px] leading-[18px]">Ships from</span>
                                <span className="text-[12px] leading-[18px] text-[#111827]">Hridved Prantij</span>
                                <span className="text-[12px] leading-[18px]">Sold by</span>
                                <span className="text-[12px] leading-[18px] text-primary">Hridved Ayurveda</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <label htmlFor="pdp-qty-desktop" className="text-[12px] leading-[14px] font-semibold">Quantity:</label>
                                <select
                                    id="pdp-qty-desktop"
                                    value={qty}
                                    disabled={isOutOfStock}
                                    onChange={(e) => setQty(Number(e.target.value) || 1)}
                                    className="flex-1 rounded-lg border border-[#C9CECA] bg-[#F5F2EB] px-3 py-1.5 text-[12px] leading-[14px] font-semibold"
                                >
                                    {Array.from({ length: qtyMax }, (_, i) => i + 1).map((value) => (
                                        <option key={value} value={value}>{value}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex flex-col gap-2.5 pt-1">
                                <button
                                    type="button"
                                    onClick={handleAddToCart}
                                    disabled={isOutOfStock}
                                    className="w-full py-3 px-4 rounded-full bg-secondary text-primary text-[14px] leading-5 font-semibold disabled:opacity-50"
                                >
                                    {isAddedState ? text('productAdded') : text('productAddToCart')}
                                </button>
                                <button
                                    type="button"
                                    onClick={handleBuyNow}
                                    disabled={isOutOfStock}
                                    className="w-full py-3 px-4 rounded-full bg-primary text-white text-[14px] leading-5 font-semibold disabled:opacity-50"
                                >
                                    {text('productBuyNow')}
                                </button>
                            </div>
                            {isAddedState && <p className="text-[12px] leading-[14px] font-semibold text-primary text-center">Added to your Cart!</p>}
                            <div className="flex items-center gap-2 text-[#414844] pt-1">
                                <Lock size={16} />
                                <span className="text-[12px] leading-[18px]">Secure transaction • COD available</span>
                            </div>
                            <div className="pt-2 border-t border-[#C9CECA]">
                                <button
                                    type="button"
                                    onClick={() => toggleWishlist(product)}
                                    className="w-full py-2 px-3 rounded-lg border border-[#C9CECA] bg-[#F5F2EB] text-[12px] leading-[14px] font-semibold"
                                >
                                    {isWishlisted ? 'Saved in Wish List' : 'Add to Wish List'}
                                </button>
                            </div>
                        </aside>
                    </section>

                    {fbtItems.length > 1 && (
                        <section className="mt-12 pt-8 border-t border-[#C9CECA]">
                            <h2 className="font-headline text-[26px] leading-8 font-semibold mb-5">Frequently bought together</h2>
                            <div className="rounded-xl border border-[#C9CECA] bg-white p-6 flex flex-col lg:flex-row items-center justify-between gap-6">
                                <div className="flex flex-wrap items-center justify-center gap-4">
                                    {fbtItems.map((item, index) => (
                                        <div key={item._id} className="flex items-center gap-4">
                                            {index > 0 && <span className="font-headline text-[26px] text-[#414844]">+</span>}
                                            <div className="flex flex-col items-center gap-2 w-36 text-center">
                                                <img src={getImageUrl(getResponsiveProductImage(item) || item.image)} alt={item.name} className="w-24 h-24 object-contain object-center rounded-lg border border-[#C9CECA] bg-[#FDFBF7] p-1" />
                                                <label className="flex items-start gap-1.5 cursor-pointer">
                                                    <input
                                                        type="checkbox"
                                                        checked={fbtSelectedIds.includes(item._id)}
                                                        onChange={() => setFbtSelectedIds((prev) => prev.includes(item._id) ? prev.filter((idValue) => idValue !== item._id) : [...prev, item._id])}
                                                        className="mt-0.5 rounded border-[#C9CECA] text-primary"
                                                    />
                                                    <span className={`text-[12px] leading-[18px] text-left ${index === 0 ? 'text-[#111827]' : 'text-primary'}`}>
                                                        {index === 0 ? 'This item: ' : ''}{item.name} ({formatInr(index === 0 ? activeVariant.price : item.price)})
                                                    </span>
                                                </label>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <div className="flex flex-col items-center lg:items-start gap-3 shrink-0 lg:border-l lg:border-[#C9CECA] lg:pl-8">
                                    <div className="flex items-baseline gap-2">
                                        <span className="text-[14px] leading-[22px] text-[#414844]">Total price:</span>
                                        <span className="font-headline text-[26px] leading-8 font-semibold tabular-nums">{formatInr(fbtTotal)}</span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={handleAddFbtToCart}
                                        className="px-6 py-2.5 rounded-full bg-secondary text-primary text-[12px] leading-4 font-semibold"
                                    >
                                        Add selected to Cart
                                    </button>
                                </div>
                            </div>
                        </section>
                    )}

                    {fromBrand.isVisible && (
                    <section className="mt-12 pt-8 border-t border-[#C9CECA]">
                        <h2 className="font-headline text-[26px] leading-8 font-semibold mb-4">{fromBrand.title}</h2>
                        <div className="rounded-xl bg-[#EDE9DF] border border-[#C9CECA] p-5">
                            <div className="grid grid-cols-4 gap-4">
                                <div className="rounded-lg bg-[#F5F2EB] border border-[#C9CECA] overflow-hidden flex flex-col justify-between min-h-[280px]">
                                    <div className="p-4 flex flex-col gap-2">
                                        <span className="w-fit px-2.5 py-0.5 rounded-[6px] bg-[#111827] text-[#FDFBF7] text-[12px] leading-[14px] font-semibold tracking-widest">{fromBrand.desktopHero.badge}</span>
                                        <h3 className="font-headline text-[26px] leading-8 font-semibold">{fromBrand.desktopHero.title}</h3>
                                        <p className="text-[12px] leading-[18px] text-[#414844]">{fromBrand.desktopHero.subtitle}</p>
                                    </div>
                                    <div className="relative h-32">
                                        <img src={getImageUrl(fromBrand.desktopHero.image)} alt={fromBrand.desktopHero.title} className="w-full h-full object-cover" />
                                        <div className="absolute inset-x-0 bottom-0 bg-[#111827]/75 px-3 py-1.5">
                                            <span className="text-[12px] leading-[14px] font-semibold text-white block truncate">{fromBrand.desktopHero.caption}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="rounded-lg bg-white border border-[#C9CECA] p-3 flex flex-col gap-3 min-h-[280px]">
                                    <div className="relative h-28 rounded-md overflow-hidden">
                                        <img src={getImageUrl(fromBrand.desktopGuide.image)} alt={fromBrand.desktopGuide.overlay} className="w-full h-full object-cover" />
                                        <div className="absolute inset-0 bg-[#111827]/55 flex items-center justify-center p-3 text-center">
                                            <span className="font-headline text-[16px] leading-6 font-semibold text-white">{fromBrand.desktopGuide.overlay}</span>
                                        </div>
                                    </div>
                                    <p className="text-[12px] leading-[18px] text-[#414844]">{fromBrand.desktopGuide.description}</p>
                                </div>
                                <div className="rounded-lg bg-white border border-[#C9CECA] p-3 flex flex-col justify-between gap-2 min-h-[280px]">
                                    <span className="text-[12px] leading-[14px] font-semibold text-primary text-center">{fromBrand.desktopRangeTitle}</span>
                                    <div className="grid grid-cols-2 gap-2 flex-1">
                                        {fromBrand.desktopRange.map((item) => (
                                            <div key={item.label} className="rounded-md bg-[#F5F2EB] p-1.5 flex flex-col items-center justify-center gap-1">
                                                <img src={getImageUrl(item.image)} alt={item.label} className="w-16 h-16 object-cover rounded-sm" />
                                                <span className="text-[12px] leading-[18px] truncate w-full text-center">{item.label}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div className="rounded-lg bg-white border border-[#C9CECA] p-4 flex flex-col items-center justify-center text-center gap-3 min-h-[280px]">
                                    <span className="text-[12px] leading-[18px] text-[#414844]">{fromBrand.desktopDoctor.eyebrow}</span>
                                    <img src={getImageUrl(fromBrand.desktopDoctor.image)} alt={fromBrand.desktopDoctor.title} className="w-20 h-20 rounded-full object-cover border-2 border-secondary" />
                                    <span className="text-[12px] leading-4 font-semibold text-primary tracking-wide">{fromBrand.desktopDoctor.title}</span>
                                    <p className="text-[12px] leading-[18px] text-[#414844]">{fromBrand.desktopDoctor.description}</p>
                                </div>
                            </div>
                        </div>
                    </section>
                    )}

                    <section className="mt-12 pt-8 border-t border-[#C9CECA]">
                        <h2 className="font-headline text-[26px] leading-8 font-semibold mb-4">{text('productDescriptionTitle')}</h2>
                        <div className="rounded-xl overflow-hidden border border-[#C9CECA]">
                            <div className="bg-gradient-to-br from-[#F5F2EB] via-white to-[#EDE9DF] p-10 grid grid-cols-12 gap-8 items-center">
                                <div className="col-span-6 flex flex-col gap-5">
                                    <div className="flex items-center gap-2">
                                        <span className="font-headline text-[26px] leading-8 font-semibold">#1</span>
                                        <span className="text-[12px] leading-4 font-semibold text-[#414844]">{product.category || 'Child Immunity Drops'}</span>
                                    </div>
                                    <div className="flex flex-col gap-1">
                                        <h3 className="font-headline text-[40px] leading-[46px] font-semibold">India&apos;s 1st</h3>
                                        <p className="font-headline text-[34px] leading-10 font-semibold text-primary">{/suv[ae]?rna|swarna/i.test(product.name || '') ? '24K Swarna Bhasma Drops' : product.name}</p>
                                    </div>
                                    <div className="pt-3 border-t border-[#C9CECA] flex flex-col gap-2">
                                        <span className="text-[14px] leading-[22px] text-[#414844]">2,000 year old process now</span>
                                        <span className="font-headline text-[34px] leading-10 font-semibold">Lab Purified</span>
                                        <p className="text-[12px] leading-[18px] text-[#414844] max-w-prose">{product.description || descriptionSub}</p>
                                    </div>
                                </div>
                                <div className="col-span-6 relative flex items-center justify-center">
                                    <div className="relative w-full max-w-md">
                                        <img src={descriptionImage} alt={product.name} className="w-full aspect-square object-cover rounded-xl border border-[#C9CECA] shadow-md" />
                                        <div className="absolute -top-3 -right-3 w-20 h-20 rounded-full bg-secondary text-primary border-2 border-white shadow-md flex flex-col items-center justify-center text-center p-1">
                                            <BadgeCheck size={16} />
                                            <span className="text-[12px] leading-[14px] font-semibold">AYUSH GMP</span>
                                        </div>
                                        <div className="absolute -bottom-4 -left-4 w-28 h-28 rounded-xl overflow-hidden border-2 border-white shadow-md">
                                            <img src={descriptionSideImage} alt="Companion formulation" className="w-full h-full object-cover" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="relative bg-[#0A4D0D] text-white grid grid-cols-12 items-center border-t border-white/15 overflow-hidden">
                                <div className="col-span-7 p-10 flex flex-col gap-3 z-10">
                                    <span className="w-fit px-3.5 py-1 rounded-full border border-white/40 text-[12px] leading-[14px] font-semibold tracking-wider">HOW TO USE</span>
                                    <h3 className="font-headline text-[40px] leading-[46px] font-semibold">Start seeing results in 60 days</h3>
                                    <p className="font-headline text-[26px] leading-8 font-semibold text-secondary">{howToUseText}</p>
                                    <p className="text-[14px] leading-[22px] text-white/85 border-t border-white/20 pt-3 mt-1 max-w-md">Give on an empty stomach every morning • Pure Gir cow ghee & wild honey base</p>
                                </div>
                                <div className="col-span-5 relative min-h-[260px]">
                                    <img src={descriptionBannerImage} alt="Daily usage" className="w-full h-full object-cover absolute inset-0" />
                                    <div className="absolute inset-0 bg-gradient-to-r from-[#0A4D0D] via-[#0A4D0D]/35 to-transparent" />
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="mt-12 pt-8 border-t border-[#C9CECA]">
                        <h2 className="font-headline text-[26px] leading-8 font-semibold mb-5">Product information</h2>
                        <div className="grid grid-cols-2 gap-6">
                            <div className="rounded-xl border border-[#C9CECA] bg-white overflow-hidden">
                                <div className="grid grid-cols-2 border-b border-[#C9CECA] px-4 py-2.5 bg-[#F5F2EB]">
                                    <span className="text-[12px] leading-[14px] font-semibold">Manufacturer</span>
                                    <span className="text-[12px] leading-[18px] text-[#414844]">Hridved Ayurveda, Prantij, Gujarat</span>
                                </div>
                                <div className="grid grid-cols-2 border-b border-[#C9CECA] px-4 py-2.5">
                                    <span className="text-[12px] leading-[14px] font-semibold">Batch Code</span>
                                    <span className="font-mono text-[12px] text-[#414844]">{batchLabel}</span>
                                </div>
                                <div className="grid grid-cols-2 px-4 py-2.5 bg-[#F5F2EB]">
                                    <span className="text-[12px] leading-[14px] font-semibold">Country of Origin</span>
                                    <span className="text-[12px] leading-[18px] text-[#414844]">India</span>
                                </div>
                            </div>
                            <div className="rounded-xl border border-[#C9CECA] bg-white overflow-hidden">
                                <div className="grid grid-cols-2 border-b border-[#C9CECA] px-4 py-2.5 bg-[#F5F2EB]">
                                    <span className="text-[12px] leading-[14px] font-semibold">Certification</span>
                                    <span className="text-[12px] leading-[18px] text-[#414844]">Ayush GMP Certified</span>
                                </div>
                                <div className="grid grid-cols-2 border-b border-[#C9CECA] px-4 py-2.5">
                                    <span className="text-[12px] leading-[14px] font-semibold">Shelf Life</span>
                                    <span className="text-[12px] leading-[18px] text-[#414844]">{product.storage ? 'See pack' : '24 Months from Mfg.'}</span>
                                </div>
                                <div className="grid grid-cols-2 px-4 py-2.5 bg-[#F5F2EB]">
                                    <span className="text-[12px] leading-[14px] font-semibold">Customer Care</span>
                                    <span className="font-mono text-[12px] text-[#414844]">+91 89804 11390</span>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section id="customer-reviews" className="mt-12 pt-8 pb-8 border-t border-[#C9CECA]">
                        <div className="grid grid-cols-12 gap-10 items-start">
                            <div className="col-span-4 flex flex-col gap-4">
                                <h2 className="font-headline text-[26px] leading-8 font-semibold">Customer reviews</h2>
                                <div className="flex items-center gap-2">
                                    <div className="flex items-center text-secondary">
                                        {[...Array(5)].map((_, i) => (
                                            <Star key={i} size={20} fill={i < Math.round(ratingValue) ? 'currentColor' : 'none'} />
                                        ))}
                                    </div>
                                    <span className="text-[14px] leading-5 font-semibold tabular-nums">{hasGenuineReviews ? `${ratingValue.toFixed(1)} out of 5` : 'No ratings yet'}</span>
                                </div>
                                <p className="text-[12px] leading-[18px] text-[#414844] tabular-nums">{reviewCount.toLocaleString('en-IN')} global ratings</p>
                                <div className="flex flex-col gap-2">
                                    {starBuckets.map((bucket) => (
                                        <div key={bucket.star} className="flex items-center gap-3">
                                            <span className="text-[12px] leading-[18px] text-primary w-12 shrink-0">{bucket.star} star</span>
                                            <div className="flex-1 h-4 rounded-sm bg-[#EDE9DF] overflow-hidden border border-[#C9CECA]">
                                                <div className="h-full bg-secondary" style={{ width: `${bucket.pct}%` }} />
                                            </div>
                                            <span className="text-[12px] leading-[18px] text-primary w-9 text-right tabular-nums">{bucket.pct}%</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="col-span-8 flex flex-col gap-5">
                                <h3 className="text-[20px] leading-7 font-bold">Top reviews from India</h3>
                                {reviewList.length > 0 ? (
                                    [...reviewList]
                                        .sort((a, b) => new Date(b.reviewDate || b.createdAt || 0) - new Date(a.reviewDate || a.createdAt || 0))
                                        .map((rev) => {
                                            const initials = String(rev.name || 'HC').split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase();
                                            const reviewDate = rev.reviewDate || rev.createdAt;
                                            return (
                                                <article key={`desk-${rev._id}`} className="pb-5 border-b border-[#C9CECA] flex flex-col gap-2">
                                                    <div className="flex items-center gap-2.5">
                                                        <span className="w-8 h-8 rounded-full bg-[#EDE9DF] flex items-center justify-center text-[12px] font-semibold text-primary">{initials}</span>
                                                        <span className="text-[12px] leading-4 font-semibold">{rev.name || 'Hridved Customer'}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2 text-secondary">
                                                        {[...Array(5)].map((_, i) => (
                                                            <Star key={i} size={14} fill={i < (rev.rating || 5) ? 'currentColor' : 'none'} />
                                                        ))}
                                                    </div>
                                                    <span className="text-[12px] leading-[18px] text-[#414844]">
                                                        Reviewed in {rev.location || 'India'}{reviewDate ? ` on ${new Date(reviewDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}` : ''} • <strong className="text-[#8C6812]">Verified Purchase</strong>
                                                    </span>
                                                    <p className="text-[14px] leading-[22px]">{rev.comment}</p>
                                                    {Array.isArray(rev.images) && rev.images.length > 0 && (
                                                        <div className="flex flex-wrap gap-2">
                                                            {rev.images.map((imgUrl, idx) => (
                                                                <button
                                                                    key={idx}
                                                                    type="button"
                                                                    onClick={() => setActiveReviewLightboxUrl(getImageUrl(imgUrl))}
                                                                    className="w-16 h-16 rounded-lg overflow-hidden border border-[#C9CECA]"
                                                                >
                                                                    <img src={getImageUrl(imgUrl)} alt={`Review photo by ${rev.name || 'Customer'}`} className="w-full h-full object-cover" />
                                                                </button>
                                                            ))}
                                                        </div>
                                                    )}
                                                </article>
                                            );
                                        })
                                ) : (
                                    <p className="text-[14px] leading-[22px] text-[#414844]">No customer reviews posted for this product yet.</p>
                                )}

                                {user ? (
                                    <form onSubmit={submitReviewHandler} className="rounded-xl bg-white border border-[#C9CECA] p-4 flex flex-col gap-3">
                                        <h3 className="text-[16px] leading-6 font-bold">Write a Verified Review</h3>
                                        <div className="flex gap-1.5">
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <button key={star} type="button" onClick={() => setRating(star)} className={rating >= star ? 'text-secondary' : 'text-gray-300'}>
                                                    <Star size={22} fill={rating >= star ? 'currentColor' : 'none'} />
                                                </button>
                                            ))}
                                        </div>
                                        <textarea
                                            rows="3"
                                            value={comment}
                                            onChange={(e) => setComment(e.target.value)}
                                            className="w-full px-3 py-2 bg-[#F5F2EB] border border-[#C9CECA] rounded-lg text-[12px] leading-[18px]"
                                            placeholder="Share your authentic experience with this formulation..."
                                            required
                                        />
                                        <button type="submit" disabled={reviewLoading} className="w-fit px-5 py-2.5 rounded-full bg-primary text-white text-[12px] font-semibold disabled:opacity-50">
                                            {reviewLoading ? 'Submitting...' : 'Submit Review'}
                                        </button>
                                    </form>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => openAuthModal({ title: 'Sign In to Review', description: 'Verify your phone number to submit a verified product review.' })}
                                        className="w-fit px-5 py-2.5 rounded-full bg-primary text-white text-[12px] font-semibold"
                                    >
                                        Sign In to Review
                                    </button>
                                )}
                            </div>
                        </div>
                    </section>
                </main>
            </div>

            <WhatsAppOrderModal
                product={getCartPayload()}
                isOpen={isWhatsAppModalOpen}
                onClose={() => setIsWhatsAppModalOpen(false)}
            />

            {activeReviewLightboxUrl && (
                <div
                    className="fixed inset-0 z-[80] bg-black/85 flex items-center justify-center p-4"
                    onClick={() => setActiveReviewLightboxUrl(null)}
                >
                    <div className="relative max-w-2xl w-full flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
                        <button
                            type="button"
                            onClick={() => setActiveReviewLightboxUrl(null)}
                            className="absolute -top-11 right-0 w-9 h-9 rounded-full bg-white text-gray-900 flex items-center justify-center"
                            aria-label="Close review photo"
                        >
                            <X size={18} />
                        </button>
                        <img
                            src={activeReviewLightboxUrl}
                            alt="Customer Review Photo"
                            className="max-h-[82vh] w-auto max-w-full rounded-2xl object-contain bg-white"
                        />
                    </div>
                </div>
            )}

            <BulkEnquiryModal
                isOpen={isBulkModalOpen}
                onClose={() => setIsBulkModalOpen(false)}
                initialProductName={product?.name}
            />
        </AnimatedPage>
    );
};

export default ProductPage;
