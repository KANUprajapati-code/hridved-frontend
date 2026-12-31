import { useState, useEffect, useMemo, useRef, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api, { getImageUrl } from '../utils/api';
import { compressImage } from '../utils/imageCompression';
import {
    Star, AlertCircle, Heart, Share2, Camera, X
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

    const { addToCart, openCartDrawer, shippingConfig } = useCart();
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
        const list = [product.image, ...(Array.isArray(product.images) ? product.images : [])]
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
        const cartIcon = document.getElementById('cart-icon-container');
        if (imageRef.current) {
            animateAddToCart(imageRef.current, cartIcon, product.image);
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

    if (loading) {
        return (
            <div className="bg-[#FDFBF7] min-h-screen px-4 py-4 animate-pulse pdp-stitch">
                <div className="max-w-[720px] mx-auto flex flex-col gap-4">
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
                ogImage={product.image}
                ogType="product"
                product={product}
                breadcrumbs={productBreadcrumbs}
            />

            <div className="bg-[#FDFBF7] min-h-screen pdp-stitch text-[#111827]">
                <main className="max-w-[720px] mx-auto px-4 py-4 flex flex-col gap-6">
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

                    <section className="flex flex-col gap-3" ref={imageRef}>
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
                            <img
                                src={selectedImage}
                                alt={product.name}
                                className="w-full aspect-square object-contain rounded-lg"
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
                            <span className="text-[12px] leading-4 font-semibold tracking-[0.25px] text-[#111827]">Select Pack Size</span>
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
                                {isAddedState ? 'Added to Cart!' : 'Add to Cart'}
                            </button>
                            <button
                                type="button"
                                onClick={handleBuyNow}
                                disabled={isOutOfStock}
                                className="w-full py-3 rounded-full bg-primary text-white text-center text-[14px] leading-5 font-semibold tracking-[0.15px] disabled:opacity-50"
                            >
                                Buy Now
                            </button>
                            {isAddedState && (
                                <p className="text-[12px] leading-[14px] font-semibold text-primary text-center">Added to Cart!</p>
                            )}
                            <PincodeShippingCheck productPrice={activeVariant.price} />
                        </div>
                    </section>

                    <section className="flex flex-col gap-3">
                        <div className="flex items-center justify-between">
                            <h2 className="font-headline text-[26px] leading-8 font-semibold text-[#111827]">From the brand</h2>
                            <span className="text-[12px] leading-[14px] font-semibold text-primary">Swipe →</span>
                        </div>
                        <div className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory">
                            <article className="w-64 shrink-0 snap-start rounded-xl bg-white border border-[#C9CECA] overflow-hidden flex flex-col">
                                <div className="w-full aspect-[16/10] bg-[#F5F2EB] overflow-hidden">
                                    <img src="/images/redesign/product-mobile/image_2.png" alt="Hridved Ayurveda" className="w-full h-full object-cover" />
                                </div>
                                <div className="p-3.5 flex flex-col gap-1.5 flex-1">
                                    <span className="w-fit px-2 py-0.5 rounded-[6px] bg-[#111827] text-[#FDFBF7] text-[12px] leading-[14px] font-semibold">HRIDVED</span>
                                    <h3 className="text-[16px] leading-6 font-bold text-[#111827]">Healthier families with Ayurveda</h3>
                                    <p className="text-[12px] leading-[18px] text-[#414844]">Classical Vedic formulations made accessible for daily family wellness.</p>
                                </div>
                            </article>
                            <article className="w-64 shrink-0 snap-start rounded-xl bg-white border border-[#C9CECA] overflow-hidden flex flex-col">
                                <div className="w-full aspect-[16/10] bg-[#F5F2EB] overflow-hidden">
                                    <img src="/images/redesign/product-mobile/image_5.png" alt="Everyday Ayurveda" className="w-full h-full object-cover" />
                                </div>
                                <div className="p-3.5 flex flex-col gap-1.5 flex-1">
                                    <span className="w-fit px-2 py-0.5 rounded-[6px] bg-[#F4E3B2] text-[#3B2A03] text-[12px] leading-[14px] font-semibold">AYUSH GMP</span>
                                    <h3 className="text-[16px] leading-6 font-bold text-[#111827]">Everyday Ayurveda</h3>
                                    <p className="text-[12px] leading-[18px] text-[#414844]">Pure, small-batch remedies crafted fresh in Prantij, Gujarat.</p>
                                </div>
                            </article>
                            <article className="w-64 shrink-0 snap-start rounded-xl bg-white border border-[#C9CECA] overflow-hidden flex flex-col">
                                <div className="w-full aspect-[16/10] bg-[#F5F2EB] overflow-hidden">
                                    <img src="/images/redesign/product-mobile/image_6.png" alt="Vaidya Guided Care" className="w-full h-full object-cover object-top" />
                                </div>
                                <div className="p-3.5 flex flex-col gap-1.5 flex-1">
                                    <span className="w-fit px-2 py-0.5 rounded-[6px] bg-[#F4E3B2] text-[#3B2A03] text-[12px] leading-[14px] font-semibold">VAIDYA GUIDED</span>
                                    <h3 className="text-[16px] leading-6 font-bold text-[#111827]">Doctor-Backed Purity</h3>
                                    <p className="text-[12px] leading-[18px] text-[#414844]">Every batch is lab-tested for heavy metals and microbial safety.</p>
                                </div>
                            </article>
                        </div>
                    </section>

                    <section className="flex flex-col gap-3">
                        <h2 className="font-headline text-[26px] leading-8 font-semibold text-[#111827]">Product Description</h2>
                        <div className="rounded-xl overflow-hidden border border-[#C9CECA]">
                            <div className="bg-gradient-to-b from-[#F5F2EB] to-white p-5 flex flex-col gap-4">
                                <span className="text-[12px] leading-4 font-semibold tracking-[0.25px] text-[#414844]">
                                    {product.category ? `#1 ${product.category}` : '#1 Child Immunity Drops'}
                                </span>
                                <h3 className="font-headline text-[28px] leading-[34px] font-semibold text-[#111827]">
                                    {descriptionHeadline}
                                </h3>
                                <img
                                    src={selectedImage}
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
