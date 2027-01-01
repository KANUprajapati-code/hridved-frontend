import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useSpring } from 'framer-motion';
import Lenis from 'lenis';
import {
    ArrowRight,
    ArrowUp,
    Star,
    ShieldCheck,
    Users,
    CheckCircle2,
    Sparkles,
    ChevronLeft,
    ChevronRight,
    X,
    Instagram,
    ExternalLink,
    MessageCircle,
    ChevronDown,
    Check,
    Phone,
    MapPin,
    RotateCcw,
    FlaskConical,
    Stethoscope,
    PackageCheck,
    Baby,
    BadgeCheck,
    Banknote,
    Heart,
    Camera,
    Film
} from 'lucide-react';
import api, { getImageUrl } from '../utils/api';
import AnimatedPage from '../components/AnimatedPage';
import ScrollReveal from '../components/ScrollReveal';
import AyurvedaThreeScene from '../components/AyurvedaThreeScene';
import AyurvedicWave from '../components/AyurvedicWave';
import Suvarnaprashan3DStory from '../components/Suvarnaprashan3DStory';
import SEO from '../components/SEO';
import { useCart } from '../context/CartContext';
import { useSiteContent } from '../context/SiteContentContext';
import { useFlyingElement } from '../hooks/useFlyingElement';
import { trackLeadEvent } from '../utils/tracking';
import { prefetchProductDetail, seedProductPreview, readCachedJson, readCachedProductList, readCachedArray, asProductList, asArray } from '../utils/productCache';
import { getResponsiveProductImage } from '../utils/productImages';
import { parseConsultation, parseTrustWall, parseLocalStores } from '../utils/storefrontSections';

const FALLBACK_PRODUCTS = [
    {
        _id: '69999d3f601a51e1407f45cc',
        name: 'HRIDVED SUVRNAPRASAN DROP 15ML',
        shortName: 'Suvarnaprashan Drop 15ml',
        category: 'Child care',
        image: '/images/products/suvarnaprashan-drops.jpg',
        price: 899,
        mrp: 999,
        rating: 4.9,
        numReviews: 528,
        monthlySoldCount: 480,
        countInStock: 100,
        badgeText: 'Best Seller',
        highlightTags: ['24K Swarna Bhasma', 'Immunity & Focus'],
    },
    {
        _id: '6a6f398909573e7d35166f11',
        name: 'HRIDVED Rosemary + Saffron — Premium Hair Oil 100ML',
        shortName: 'Rosemary + Saffron Oil',
        category: 'Hair care',
        image: '/images/products/rosemary-hairoil.jpg',
        price: 428,
        mrp: 450,
        rating: 4.8,
        numReviews: 312,
        monthlySoldCount: 265,
        countInStock: 100,
        badgeText: 'Hridved Assured',
        highlightTags: ['Hair Fall Control', 'Scalp Strength'],
    },
    {
        _id: '6999a65886b406f10ee6ce3b',
        name: 'Hridved Kumkumadi Tailam 20ml',
        shortName: 'Kumkumadi Tailam 20ml',
        category: 'Skin care',
        image: '/images/products/kumkumadi-tailam.jpg',
        price: 846,
        mrp: 890,
        rating: 4.5,
        numReviews: 215,
        monthlySoldCount: 190,
        countInStock: 100,
        badgeText: 'Pure Saffron',
        highlightTags: ['Natural Skin Glow', 'Kashmiri Saffron'],
    },
    {
        _id: '6af1b08b74469a7580a31a1a',
        name: 'HRIDVED Tibet Shilajit Resin – 25GM',
        shortName: 'Tibet Shilajit Resin 25g',
        category: 'Immunity',
        image: '/images/products/shilajit-resin.jpg',
        price: 1899,
        mrp: 1999,
        rating: 4.6,
        numReviews: 340,
        monthlySoldCount: 295,
        countInStock: 100,
        badgeText: 'Hridved Assured',
        highlightTags: ['Daily Stamina', 'Lab-Tested Purity'],
    },
];

const FALLBACK_CONCERN_CATEGORIES = [
    { name: 'Child Care', image: '/images/stitch/image_2.png', alt: 'Child Care & Immunity' },
    { name: 'Hair Care', image: '/images/stitch/image_4.png', alt: 'Hair Care Oil' },
    { name: 'Immunity', image: '/images/stitch/image_3.png', alt: 'Immunity & Vitality' },
    { name: 'Skin Care', image: '/images/stitch/skin_care.png', alt: 'Skin Care Elixirs' },
];

const VAIDYA_CONCERNS = [
    'Child Immunity & Focus',
    'Hair Fall & Thinning',
    'Low Energy & Digestion',
    'Skin Dullness',
];

const STITCH_REEL_IMAGES = [
    '/images/stitch/image_9.png',
    '/images/stitch/image_10.png',
    '/images/stitch/image_11.png',
    '/images/stitch/image_12.png',
];

const TRUST_MARQUEE_ITEMS = [
    { icon: 'stethoscope', label: 'Doctor Formulated' },
    { icon: 'baby', label: 'Newborn & Family Safe' },
    { icon: 'sparkles', label: '100% Classical Ayurvedic' },
    { icon: 'flask', label: 'Zero Heavy Metals · Lab Tested' },
    { icon: 'badge', label: 'Small-Batch Prantij Clinic' },
];

const GOLD_SOFT_WAVES = [
    { color: 'rgba(212, 175, 55, 0.25)', amplitude: 14, frequency: 0.008, speed: 0.018, phase: 0 },
    { color: 'rgba(5, 56, 7, 0.14)', amplitude: 18, frequency: 0.0055, speed: 0.012, phase: 2.1 },
    { color: '#F5F2EB', amplitude: 11, frequency: 0.007, speed: 0.015, phase: 4.2, fillToBottom: true },
];

const SURFACE_WAVES = [
    { color: 'rgba(212, 175, 55, 0.22)', amplitude: 12, frequency: 0.0075, speed: 0.016, phase: 0.8 },
    { color: 'rgba(10, 77, 13, 0.12)', amplitude: 15, frequency: 0.005, speed: 0.011, phase: 2.8 },
    { color: '#FDFBF7', amplitude: 11, frequency: 0.0065, speed: 0.014, phase: 4.9, fillToBottom: true },
];

const REEL_TO_CREAM_WAVES = [
    { color: 'rgba(212, 175, 55, 0.28)', amplitude: 13, frequency: 0.0085, speed: 0.017, phase: 0.4 },
    { color: 'rgba(5, 56, 7, 0.14)', amplitude: 16, frequency: 0.0058, speed: 0.012, phase: 2.3 },
    { color: '#F5F2EB', amplitude: 10, frequency: 0.007, speed: 0.014, phase: 4.5, fillToBottom: true },
];

const HERO_INNER_WAVES = [
    { color: 'rgba(212, 175, 55, 0.34)', amplitude: 10, frequency: 0.009, speed: 0.02, phase: 0 },
    { color: 'rgba(5, 56, 7, 0.16)', amplitude: 13, frequency: 0.006, speed: 0.013, phase: 1.9 },
    { color: 'rgba(5, 56, 7, 0.06)', amplitude: 9, frequency: 0.0075, speed: 0.016, phase: 3.7, fillToBottom: true },
];

const getProductHighlights = (product) => {
    if (Array.isArray(product?.highlightTags) && product.highlightTags.length >= 2) {
        return product.highlightTags.slice(0, 2);
    }
    const lower = (product?.name || '').toLowerCase();
    if (lower.includes('suvrnaprasan') || lower.includes('suvarnaprashan') || lower.includes('drop')) {
        return ['24K Swarna Bhasma', 'Immunity & Focus'];
    }
    if (lower.includes('rosemary') || lower.includes('hair')) {
        return ['Hair Fall Control', 'Scalp Strength'];
    }
    if (lower.includes('kumkumadi') || lower.includes('tailam') || lower.includes('skin')) {
        return ['Natural Skin Glow', 'Kashmiri Saffron'];
    }
    if (lower.includes('shilajit') || lower.includes('resin')) {
        return ['Daily Stamina', 'Lab-Tested Purity'];
    }
    if (lower.includes('avleh')) {
        return ['30mg Swarna Bhasma', 'Brain & Immunity'];
    }
    return ['Classical Ayurveda', 'Ayush GMP Pure'];
};

const isDirectVideoFile = (url) => Boolean(url && /\.(mp4|mov|webm)(?:\?|$)/i.test(url));

const HomePage = () => {
    const { addToCart, openCartDrawer, isCartDrawerOpen, shippingConfig } = useCart();
    const { text } = useSiteContent();
    const { animateAddToCart } = useFlyingElement();
    const lenisRef = useRef(null);

    // Lenis butter-smooth inertial scrolling engine for mouse wheel, trackpad & anchor links
    useEffect(() => {
        if (typeof window === 'undefined') return undefined;
        const prefersReducedMotion =
            window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (prefersReducedMotion) return undefined;

        const lenis = new Lenis({
            duration: 0.78,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            orientation: 'vertical',
            gestureOrientation: 'vertical',
            smoothWheel: true,
            wheelMultiplier: 1.05,
            touchMultiplier: 1.25,
        });
        lenisRef.current = lenis;

        let rafId;
        const raf = (time) => {
            lenis.raf(time);
            rafId = requestAnimationFrame(raf);
        };
        rafId = requestAnimationFrame(raf);

        return () => {
            cancelAnimationFrame(rafId);
            lenis.destroy();
            lenisRef.current = null;
        };
    }, []);

    // Smooth Scroll Progress Bar using Framer Motion
    const { scrollYProgress } = useScroll();
    const smoothScrollProgress = useSpring(scrollYProgress, {
        stiffness: 180,
        damping: 26,
        restDelta: 0.001,
    });

    const [content, setContent] = useState(() => readCachedJson('hridved_cached_content', null));

    const [bestsellers, setBestsellers] = useState(() => readCachedProductList('hridved_cached_bestsellers'));

    const [allProducts, setAllProducts] = useState(() => readCachedProductList('hridved_cached_shop_products'));

    const [categories, setCategories] = useState(() => readCachedArray('hridved_cached_categories'));

    // Interactive Stitch States
    const [heroSlide, setHeroSlide] = useState(0);
    const [isHeroPaused, setIsHeroPaused] = useState(false);
    const [addedProductId, setAddedProductId] = useState(null);
    const [addedComboId, setAddedComboId] = useState(null);
    const [bundleSelectedIds, setBundleSelectedIds] = useState([
        '69999d3f601a51e1407f45cc',
        '6a6f398909573e7d35166f11',
    ]);
    const [bundleAddedFlash, setBundleAddedFlash] = useState(false);
    const [selectedConcern, setSelectedConcern] = useState(VAIDYA_CONCERNS[0]);
    const [showCallbackForm, setShowCallbackForm] = useState(false);
    const [callbackName, setCallbackName] = useState('');
    const [callbackPhone, setCallbackPhone] = useState('');
    const [callbackStatus, setCallbackStatus] = useState('idle');
    const [callbackMsg, setCallbackMsg] = useState('');
    const [openFaqIndex, setOpenFaqIndex] = useState(0);

    // Scroll Feature States
    const [showBackToTop, setShowBackToTop] = useState(false);

    // Client Attachment States
    const [storyFilter, setStoryFilter] = useState('all'); // all | photo
    const [showStoryForm, setShowStoryForm] = useState(false);
    const [storyName, setStoryName] = useState('');
    const [storyCity, setStoryCity] = useState('');
    const [storyProduct, setStoryProduct] = useState('Suvarnaprashan Drop 15ml');
    const [storyQuote, setStoryQuote] = useState('');
    const [storyPhotoPreview, setStoryPhotoPreview] = useState('');
    const [storySubmitMsg, setStorySubmitMsg] = useState('');
    const [userAttachedStories, setUserAttachedStories] = useState(() => {
        try {
            const saved = localStorage.getItem('hridved_client_stories');
            return asArray(saved ? JSON.parse(saved) : []);
        } catch {
            return [];
        }
    });

    // Reels & Modal States
    const [activeVideoUrl, setActiveVideoUrl] = useState(null);
    const reelSectionRef = useRef(null);
    const [activeReelIndex, setActiveReelIndex] = useState(0);

    const resolveSrc = (img) => {
        if (!img || typeof img !== 'string') return '/images/stitch/image_2.png';
        if (img.startsWith('/images/stitch/') || img.startsWith('data:')) return img;
        return getImageUrl(img);
    };

    const isYouTubeUrl = (url) => Boolean(url && (url.includes('youtube.com') || url.includes('youtu.be')));
    const getYouTubeEmbedUrl = (url) => {
        if (!url) return '';
        let videoId = '';
        if (url.includes('youtube.com/watch')) {
            const urlParams = new URLSearchParams(url.split('?')[1]);
            videoId = urlParams.get('v');
        } else if (url.includes('youtu.be/')) {
            videoId = url.split('youtu.be/')[1]?.split('?')[0];
        } else if (url.includes('youtube.com/embed/')) {
            videoId = url.split('youtube.com/embed/')[1]?.split('?')[0];
        }
        return `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}`;
    };

    const isInstagramUrl = (url) =>
        Boolean(url && (/instagram\.com\/(?:reel|reels|p|tv)\/([a-zA-Z0-9_-]+)/i.test(url) || url.includes('instagram.com')));

    const isDirectVideoUrl = (url) => {
        if (!url || typeof url !== 'string') return false;
        const value = url.toLowerCase();
        return (
            value.includes('/video/upload/') ||
            /\.(mp4|webm|mov|m4v)(\?|$)/i.test(value) ||
            value.startsWith('/uploads/') ||
            value.startsWith('/videos/')
        );
    };

    const getInstagramEmbedUrl = (url) => {
        if (!url) return '';
        const iframeMatch = url.match(/src=["']([^"']+)["']/);
        if (iframeMatch) url = iframeMatch[1];
        const match = url.match(/instagram\.com\/(?:reel|reels|p|tv)\/([a-zA-Z0-9_-]+)/i);
        if (match && match[1]) return `https://www.instagram.com/reel/${match[1]}/embed/`;
        return url;
    };

    useEffect(() => {
        const handleScroll = () => {
            setShowBackToTop(window.scrollY > 520);
        };
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [contentRes, bestsellersRes, allProductsRes, categoriesRes] = await Promise.allSettled([
                    api.get('/content'),
                    api.get('/products?isBestseller=true'),
                    api.get('/products'),
                    api.get('/categories'),
                ]);

                if (contentRes.status === 'fulfilled' && contentRes.value?.data) {
                    setContent(contentRes.value.data);
                    try {
                        localStorage.setItem('hridved_cached_content', JSON.stringify(contentRes.value.data));
                    } catch { /* ignore */ }
                }
                if (bestsellersRes.status === 'fulfilled') {
                    const nextBestsellers = asProductList(bestsellersRes.value?.data);
                    if (nextBestsellers.length > 0) {
                        setBestsellers(nextBestsellers);
                        try {
                            localStorage.setItem('hridved_cached_bestsellers', JSON.stringify(nextBestsellers));
                        } catch { /* ignore */ }
                    }
                }
                if (allProductsRes.status === 'fulfilled') {
                    const nextProducts = asProductList(allProductsRes.value?.data);
                    if (nextProducts.length > 0) {
                        setAllProducts(nextProducts);
                        try {
                            localStorage.setItem('hridved_cached_shop_products', JSON.stringify(nextProducts));
                        } catch { /* ignore */ }
                    }
                }
                if (categoriesRes.status === 'fulfilled') {
                    const nextCategories = asArray(categoriesRes.value?.data);
                    if (nextCategories.length > 0) {
                        setCategories(nextCategories);
                        try {
                            localStorage.setItem('hridved_cached_categories', JSON.stringify(nextCategories));
                        } catch { /* ignore */ }
                    }
                }
            } catch (error) {
                console.error('Failed to load home page data from MongoDB', error);
            }
        };
        fetchData();
    }, []);

    // Hero Carousel Auto-Rotation (7s)
    useEffect(() => {
        if (isHeroPaused) return;
        const timer = setInterval(() => {
            setHeroSlide((prev) => (prev + 1) % 3);
        }, 7000);
        return () => clearInterval(timer);
    }, [isHeroPaused]);

    // Pool of live products (merge bestsellers + allProducts deduplicated)
    const productPool = (() => {
        const map = new Map();
        [...asProductList(bestsellers), ...asProductList(allProducts)].forEach((p) => {
            if (p && p._id && !map.has(p._id)) map.set(p._id, p);
        });
        return Array.from(map.values());
    })();

    const findLiveProduct = (id, keyword) => {
        return (
            productPool.find((p) => p._id === id) ||
            productPool.find((p) => keyword && p.name?.toLowerCase().includes(keyword.toLowerCase())) ||
            FALLBACK_PRODUCTS.find((p) => p._id === id) ||
            FALLBACK_PRODUCTS[0]
        );
    };

    const suvarnaprashanDrop = findLiveProduct('69999d3f601a51e1407f45cc', 'suvrnaprasan drop');
    const suvarnaprashanAvleh = findLiveProduct('69fd692130cab6ef7b6aa937', 'avleh');
    const rosemaryOil = findLiveProduct('6a6f398909573e7d35166f11', 'rosemary');
    const kumkumadiTailam = findLiveProduct('6999a65886b406f10ee6ce3b', 'kumkumadi');
    const shilajitResin = findLiveProduct('6af1b08b74469a7580a31a1a', 'shilajit');

    const displayBestsellers = (() => {
        const liveBestsellers = asProductList(bestsellers);
        const source = liveBestsellers.length > 0 ? liveBestsellers : productPool;
        if (source.length >= 4) return source.slice(0, 4);
        if (source.length > 0) {
            const ids = new Set(source.map((p) => p._id));
            return [...source, ...FALLBACK_PRODUCTS.filter((f) => !ids.has(f._id))].slice(0, 4);
        }
        return FALLBACK_PRODUCTS;
    })();

    const bundleCatalog = [
        {
            id: suvarnaprashanDrop._id || '69999d3f601a51e1407f45cc',
            title: 'Suvarnaprashan 15ml',
            subtitle: 'Child Immunity',
            image: resolveSrc(getResponsiveProductImage(suvarnaprashanDrop) || suvarnaprashanDrop.image) || '/images/products/suvarnaprashan-drops.jpg',
            product: suvarnaprashanDrop,
            price: Number(suvarnaprashanDrop.price) || 899,
        },
        {
            id: rosemaryOil._id || '6a6f398909573e7d35166f11',
            title: 'Rosemary Hair Oil',
            subtitle: 'Hair Fall Control',
            image: resolveSrc(getResponsiveProductImage(rosemaryOil) || rosemaryOil.image) || '/images/products/rosemary-hairoil.jpg',
            product: rosemaryOil,
            price: Number(rosemaryOil.price) || 428,
        },
        {
            id: kumkumadiTailam._id || '6999a65886b406f10ee6ce3b',
            title: 'Kumkumadi Tailam',
            subtitle: 'Saffron Glow',
            image: resolveSrc(getResponsiveProductImage(kumkumadiTailam) || kumkumadiTailam.image) || '/images/products/kumkumadi-tailam.jpg',
            product: kumkumadiTailam,
            price: Number(kumkumadiTailam.price) || 846,
        },
        {
            id: shilajitResin._id || '6af1b08b74469a7580a31a1a',
            title: 'Tibet Shilajit 25g',
            subtitle: 'Daily Vitality',
            image: resolveSrc(getResponsiveProductImage(shilajitResin) || shilajitResin.image) || '/images/products/shilajit-resin.jpg',
            product: shilajitResin,
            price: Number(shilajitResin.price) || 1899,
        },
    ];

    const selectedBundleItems = bundleCatalog.filter((item) => bundleSelectedIds.includes(item.id));
    const bundleRawTotal = selectedBundleItems.reduce((sum, item) => sum + item.price, 0);
    const bundleDiscount = Math.round(bundleRawTotal * 0.15);
    const bundleFinalTotal = bundleRawTotal - bundleDiscount;

    const toggleBundleItem = (id) => {
        setBundleSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((itemId) => itemId !== id) : [...prev, id]
        );
    };

    const handleAddBundleToBag = () => {
        if (selectedBundleItems.length === 0) return;
        selectedBundleItems.forEach((item) => {
            if (item.product?._id) {
                addToCart(item.product, 1);
            }
        });
        trackLeadEvent({
            actionType: 'add_to_cart',
            product: selectedBundleItems[0].product,
            cartTotal: bundleFinalTotal || bundleRawTotal,
        });
        setBundleAddedFlash(true);
        setTimeout(() => setBundleAddedFlash(false), 1600);
        if (openCartDrawer) openCartDrawer();
    };

    const displayCategories = (() => {
        const filtered = asArray(categories).filter(
            (cat) => cat?.name && cat.name.toLowerCase() !== 'consultation'
        );
        if (filtered.length > 0) {
            return filtered.slice(0, 4).map((cat, idx) => {
                const lower = cat.name.toLowerCase();
                let fallbackImg = FALLBACK_CONCERN_CATEGORIES[idx % 4].image;
                if (lower.includes('child') || lower.includes('suv')) fallbackImg = '/images/stitch/image_2.png';
                else if (lower.includes('hair')) fallbackImg = '/images/stitch/image_4.png';
                else if (lower.includes('immun') || lower.includes('vital')) fallbackImg = '/images/stitch/image_3.png';
                else if (lower.includes('skin') || lower.includes('face')) fallbackImg = '/images/stitch/skin_care.png';
                return {
                    _id: cat._id || cat.name,
                    name: cat.name,
                    image: cat.image ? resolveSrc(cat.image) : fallbackImg,
                };
            });
        }
        return FALLBACK_CONCERN_CATEGORIES.map((c) => ({ ...c, _id: c.name }));
    })();

    const freeShippingThreshold = Number(shippingConfig?.freeShippingThreshold) || 499;
    const isAlwaysFreeShipping = Boolean(shippingConfig?.isFreeShipping || Number(shippingConfig?.shippingFee) === 0);
    const shippingLabel = isAlwaysFreeShipping ? 'Free Pan-India Shipping' : `Free Shipping ₹${freeShippingThreshold}+`;

    const heroSlideCopy = [0, 1, 2].map((index) => {
        const fallbacks = [
            {
                title: 'Fresh Ayurveda from our Prantij Clinic.',
                subtitle: 'Small-batch Suvarnaprashan Drops with 24K Swarna Bhasma, prepared for growing children and daily family care.',
                ctaText: 'Shop Suvarnaprashan',
                ctaLink: `/product/${suvarnaprashanDrop._id}`,
                image: '/images/banners/drops.jpg',
            },
            {
                title: 'Rosemary + Saffron Hair Oil.',
                subtitle: 'A nourishing champi oil for stronger roots, less hair fall, and a calmer daily scalp ritual.',
                ctaText: 'Shop Hair Oil',
                ctaLink: `/product/${rosemaryOil._id}`,
                image: '/images/banners/rosemary.jpg',
            },
            {
                title: 'Suvarnaprashan Avleh for Growing Kids.',
                subtitle: 'Classical 30g avaleha with Suvarna Bhasma, made for gentle daily nourishment and healthy growth.',
                ctaText: 'Shop Avleh',
                ctaLink: `/product/${suvarnaprashanAvleh._id}`,
                image: '/images/banners/avleh.jpg',
            },
        ][index];
        const desktopImage = fallbacks.image;
        const mobileImage = fallbacks.image;
        return {
            title: fallbacks.title,
            subtitle: fallbacks.subtitle,
            ctaText: fallbacks.ctaText,
            ctaLink: fallbacks.ctaLink,
            desktopImage,
            mobileImage,
        };
    });

    const valueCombos = [
        {
            id: 'child-immunity-duo',
            title: 'Child Immunity Duo',
            subtitle: 'Suvarnaprashan Drops 15ml + Avleh 30g',
            image: '/images/products/suvarnaprashan-drops.jpg',
            products: [suvarnaprashanDrop, suvarnaprashanAvleh],
            displayPrice: (Number(suvarnaprashanDrop.price) || 899) + (Number(suvarnaprashanAvleh.price) || 2800),
            displayMrp:
                Math.max(Number(suvarnaprashanDrop.mrp) || 999, Number(suvarnaprashanDrop.price) || 899) +
                Math.max(Number(suvarnaprashanAvleh.mrp) || 2800, Number(suvarnaprashanAvleh.price) || 2800),
        },
        {
            id: 'hair-skin-ritual',
            title: 'Hair & Skin Ritual',
            subtitle: 'Rosemary Saffron Oil 100ml + Kumkumadi 20ml',
            image: '/images/products/rosemary-hairoil.jpg',
            products: [rosemaryOil, kumkumadiTailam],
            displayPrice: (Number(rosemaryOil.price) || 428) + (Number(kumkumadiTailam.price) || 846),
            displayMrp:
                Math.max(Number(rosemaryOil.mrp) || 450, Number(rosemaryOil.price) || 428) +
                Math.max(Number(kumkumadiTailam.mrp) || 890, Number(kumkumadiTailam.price) || 846),
        },
    ];

    // Live Reels Data combining MongoDB + rich fallback video & Instagram stories
    const reelReviews = (() => {
        const dbReels = content?.videos?.items || [];
        const defaults = [
            {
                title: 'Suvarnaprashan Morning Ritual',
                tag: 'Child Immunity',
                image: '/images/stitch/image_9.png',
                link: 'https://res.cloudinary.com/dzyyckpal/video/upload/v1793331663/hridved_uploads/HRIDVED_Suvarnaprashan_video_prompt_1080p_20261023225502__1_-1793331662968.mp4',
            },
            {
                title: 'Keshya Hair Oil Results',
                tag: 'Hair Care',
                image: '/images/stitch/image_10.png',
                link: 'https://www.instagram.com/reel/DdOaaICpQW2/',
            },
            {
                title: 'Kumkumadi Night Glow',
                tag: 'Skin Elixir',
                image: '/images/stitch/image_11.png',
                link: 'https://www.instagram.com/reel/DcLvPA4BBe0/',
            },
            {
                title: 'Prantij Clinic Immunity Routine',
                tag: 'Family Care',
                image: '/images/stitch/image_12.png',
                link: 'https://www.instagram.com/reel/DdOaaICpQW2/',
            },
        ];

        const baseReels = dbReels.length > 0
            ? dbReels.map((item, idx) => ({
                  ...item,
                  title: item.title || defaults[idx % defaults.length].title,
                  tag: item.description || defaults[idx % defaults.length].tag,
                  image: item.image ? resolveSrc(item.image) : STITCH_REEL_IMAGES[idx % STITCH_REEL_IMAGES.length],
              }))
            : defaults;

        if (baseReels.length < 4) {
            const padded = [...baseReels];
            while (padded.length < 4) {
                const i = padded.length;
                padded.push({
                    title: baseReels[i % baseReels.length]?.title || defaults[i % defaults.length].title,
                    tag: baseReels[i % baseReels.length]?.tag || defaults[i % defaults.length].tag,
                    image: STITCH_REEL_IMAGES[i % STITCH_REEL_IMAGES.length],
                    link: baseReels[i % baseReels.length]?.link || defaults[i % defaults.length].link,
                });
            }
            return padded;
        }
        return baseReels;
    })();

    const handleOpenReel = (url, index) => {
        if (!url) return;
        setActiveVideoUrl(url);
        setActiveReelIndex(index);
    };

    const handleNextReel = () => {
        if (!reelReviews.length) return;
        const nextIdx = (activeReelIndex + 1) % reelReviews.length;
        setActiveReelIndex(nextIdx);
        setActiveVideoUrl(reelReviews[nextIdx].link);
    };

    const handlePrevReel = () => {
        if (!reelReviews.length) return;
        const prevIdx = (activeReelIndex - 1 + reelReviews.length) % reelReviews.length;
        setActiveReelIndex(prevIdx);
        setActiveVideoUrl(reelReviews[prevIdx].link);
    };

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') setActiveVideoUrl(null);
            if (e.key === 'ArrowRight' && activeVideoUrl) handleNextReel();
            if (e.key === 'ArrowLeft' && activeVideoUrl) handlePrevReel();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [activeVideoUrl, activeReelIndex]);

    useEffect(() => {
        const section = reelSectionRef.current;
        if (!section) return undefined;

        const syncReelPlayback = (shouldPlay) => {
            section.querySelectorAll('video[data-reel-preview]').forEach((video) => {
                if (shouldPlay && !activeVideoUrl) {
                    video.play().catch(() => {});
                } else {
                    video.pause();
                }
            });
        };

        const observer = new IntersectionObserver(
            ([entry]) => syncReelPlayback(Boolean(entry?.isIntersecting)),
            { threshold: 0.2 }
        );
        observer.observe(section);
        return () => observer.disconnect();
    }, [activeVideoUrl, reelReviews.length]);

    const handleAddProduct = (e, product, imgElementId) => {
        e.preventDefault();
        e.stopPropagation();
        const cartIcon = document.getElementById('cart-icon-container');
        const imgEl = imgElementId ? document.getElementById(imgElementId) : null;
        if (imgEl && cartIcon) {
            animateAddToCart(imgEl, cartIcon, resolveSrc(getResponsiveProductImage(product) || product.image));
        }
        addToCart(product, 1);
        trackLeadEvent({ actionType: 'add_to_cart', product, cartTotal: product.price });
        setAddedProductId(product._id);
        setTimeout(() => setAddedProductId((curr) => (curr === product._id ? null : curr)), 1400);
        if (openCartDrawer) openCartDrawer();
    };

    const handleAddCombo = (combo) => {
        let total = 0;
        combo.products.forEach((prod) => {
            if (prod?._id) {
                addToCart(prod, 1);
                total += Number(prod.price) || 0;
            }
        });
        trackLeadEvent({
            actionType: 'add_to_cart',
            product: combo.products[0],
            cartTotal: total || combo.displayPrice,
        });
        setAddedComboId(combo.id);
        setTimeout(() => setAddedComboId((curr) => (curr === combo.id ? null : curr)), 1600);
        if (openCartDrawer) openCartDrawer();
    };

    const handleCallbackSubmit = async (e) => {
        e.preventDefault();
        const cleanPhone = callbackPhone.replace(/\D/g, '');
        if (!callbackName.trim() || cleanPhone.length < 10) {
            setCallbackStatus('error');
            setCallbackMsg('Please enter your name and a valid 10-digit mobile number.');
            return;
        }
        setCallbackStatus('loading');
        try {
            await api.post('/contact', {
                name: callbackName.trim(),
                phone: cleanPhone,
                email: `callback-${cleanPhone}@hridved.in`,
                message: `Free Vaidya Call-Back Request — Health Concern: ${selectedConcern} | Phone: ${callbackPhone}`,
            });
            setCallbackStatus('success');
            setCallbackMsg('Call-back booked! Our Prantij Vaidya team will reach out shortly.');
            setCallbackName('');
            setCallbackPhone('');
        } catch {
            setCallbackStatus('error');
            setCallbackMsg('Could not submit right now. Please tap WhatsApp Vaidya for instant help.');
        }
    };

    const scrollToTarget = (target) => {
        if (lenisRef.current) {
            lenisRef.current.scrollTo(target, { duration: 1.15 });
        } else if (typeof target === 'number') {
            window.scrollTo({ top: target, behavior: 'smooth' });
        } else {
            document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' });
        }
    };

    useEffect(() => {
        if (!lenisRef.current) return;
        if (activeVideoUrl || isCartDrawerOpen) lenisRef.current.stop();
        else lenisRef.current.start();
    }, [activeVideoUrl, isCartDrawerOpen]);

    const handleStoryPhotoChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === 'string') {
                setStoryPhotoPreview(reader.result);
            }
        };
        reader.readAsDataURL(file);
    };

    const handleStorySubmit = async (e) => {
        e.preventDefault();
        if (!storyName.trim() || !storyQuote.trim()) return;

        const newStory = {
            quote: `“${storyQuote.trim()}”`,
            name: storyName.trim(),
            city: storyCity.trim() || 'India',
            product: storyProduct,
            photo: storyPhotoPreview || '',
            repeatOrder: 'Verified Family Story',
        };

        const updated = [newStory, ...userAttachedStories];
        setUserAttachedStories(updated);
        try {
            localStorage.setItem('hridved_client_stories', JSON.stringify(updated.slice(0, 6)));
        } catch { /* ignore */ }

        try {
            await api.post('/contact', {
                name: newStory.name,
                email: `story-${Date.now()}@hridved.in`,
                message: `Client Family Story Attachment (${newStory.city} • ${newStory.product}): ${storyQuote.trim()}`,
            });
        } catch { /* still show local attached story immediately */ }

        setStorySubmitMsg('Thank you! Your family review has been attached below.');
        setStoryName('');
        setStoryCity('');
        setStoryQuote('');
        setStoryPhotoPreview('');
        setTimeout(() => {
            setShowStoryForm(false);
            setStorySubmitMsg('');
        }, 1800);
    };

    const clinicStats = (() => {
        const dbStats = content?.communityStats?.items;
        if (Array.isArray(dbStats) && dbStats.length >= 3) {
            return dbStats.slice(0, 3).map((s, idx) => ({
                count: s.count || s.value || s.title || ['25,000+', '5000+', '68,500+'][idx],
                label: s.label || s.badge || ['Indian Families', 'Doctors Connected', 'Bottles Delivered'][idx],
                sub: s.sub || s.description || ['Served across 28+ states', 'Certified B.A.M.S. doctors', 'Ayush GMP lab-tested batches'][idx],
            }));
        }
        return [
            { count: '25,000+', label: 'Indian Families', sub: 'Served across 28+ states' },
            { count: '5000+', label: 'Doctors Connected', sub: 'Certified B.A.M.S. doctors' },
            { count: '68,500+', label: 'Bottles Delivered', sub: 'Ayush GMP lab-tested batches' },
        ];
    })();

    // Client Attachment Reviews: combines user attached stories + live MongoDB product photo reviews + curated defaults
    const clientAttachmentReviews = (() => {
        const livePhotoReviews = [];
        productPool.forEach((p) => {
            if (Array.isArray(p.reviews)) {
                p.reviews.forEach((r) => {
                    if (r?.comment && r?.name) {
                        livePhotoReviews.push({
                            quote: `“${r.comment}”`,
                            name: r.name,
                            city: r.city || 'Verified Order',
                            product: p.shortName || p.name,
                            photo: r.image ? resolveSrc(r.image) : '',
                            repeatOrder: 'Verified Buyer',
                        });
                    }
                });
            }
        });

        const baseStories = parseTrustWall(content?.trustWall).stories.map((story) => ({
            ...story,
            photo: story.photo ? resolveSrc(story.photo) : '',
        }));

        const merged = [...asArray(userAttachedStories), ...livePhotoReviews.slice(0, 2), ...baseStories];
        const filtered = storyFilter === 'photo' ? merged.filter((m) => Boolean(m.photo)) : merged;
        return filtered.slice(0, 4);
    })();

    const parentingGuides = [
        {
            image: '/images/stitch/image_8.png',
            alt: 'How long does Suvarnaprashan take to show results',
            meta: 'CHILD IMMUNITY • 4 MIN READ',
            title: 'How Long Does Suvarnaprashan Take to Show Results?',
            summary: 'A practical 30-60-90 day timeline for parents starting 24K Swarna Bhasma drops.',
            to: `/product/${suvarnaprashanDrop._id}`,
        },
        {
            image: '/images/stitch/image_4.png',
            alt: 'Why cold-infused rosemary and saffron reduce hair fall',
            meta: 'HAIR CARE • 3 MIN READ',
            title: 'Why Rosemary + Saffron Reduces Post-Stress Hair Fall',
            summary: 'Dr. Meera Patel’s weekly warm-oil champi routine for stronger hair roots.',
            to: `/product/${rosemaryOil._id}`,
        },
        {
            image: '/images/stitch/image_5.png',
            alt: 'Nighttime Kumkumadi ritual for glowing skin',
            meta: 'SKIN RITUAL • 3 MIN READ',
            title: '2 Drops at Night: The Classical Kumkumadi Guide',
            summary: 'How pure Kashmiri saffron and Manjistha brighten uneven tone without harsh actives.',
            to: `/product/${kumkumadiTailam._id}`,
        },
    ];

    const stitchDefaultFaqs = [
        {
            question: 'Is Hridved Suvarnaprashan safe for daily use by children?',
            answer: 'Yes. Our Suvarnaprashan Drops are prepared in our Ayush GMP-certified Gujarat facility and lab-tested for heavy metals, making them safe for ages 0–16 when taken in the recommended drops.',
        },
        {
            question: 'How soon do we see results with Ayurvedic formulations?',
            answer: 'Ayurveda works gently from the root. Most families notice improved digestion and energy within 3–4 weeks, while deeper immunity and hair strength build steadily over 60–90 days.',
        },
        {
            question: 'Do you offer Cash on Delivery and free shipping?',
            answer: isAlwaysFreeShipping
                ? 'Yes, we ship across India within 24 hours with free delivery on all orders and Cash on Delivery available at no extra fee.'
                : `Yes, we ship across India within 24 hours with free delivery on orders above ₹${freeShippingThreshold} and Cash on Delivery available at no extra fee.`,
        },
    ];
    const displayFaqs = content?.faqs?.items?.length > 0 ? content.faqs.items : stitchDefaultFaqs;
    const consultation = parseConsultation(content?.consultation);
    const trustWall = parseTrustWall(content?.trustWall);
    const localStores = parseLocalStores(content?.localStores);
    const vaidyaConcerns = consultation.concerns.length ? consultation.concerns : VAIDYA_CONCERNS;

    const whatsappUrl = `https://wa.me/917990934095?text=${encodeURIComponent(
        `Namaste Hridved Vaidya! I would like consultation regarding: ${selectedConcern}`
    )}`;

    const heroDropPrice = Number(suvarnaprashanDrop.price) || 899;
    const heroDropMonthly = Number(suvarnaprashanDrop.monthlySoldCount) || 480;

    return (
        <>
            <AnimatedPage>
                <SEO
                    title="Hridved Ayurveda — Ancient Wisdom, Modern Purity"
                    description="Prepared fresh at our Prantij clinic using classical Vedic methods — trusted by 25,000+ Indian households for daily immunity, hair, and skin care."
                    includeOrganization={true}
                    includeSearchAction={true}
                    faqs={displayFaqs}
                />

                {/* Smooth Golden Scroll Progress Bar pinned cleanly at top */}
                <motion.div
                    aria-hidden="true"
                    className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-light-primary via-stitch-gold to-light-primary origin-left z-50 pointer-events-none"
                    style={{ scaleX: smoothScrollProgress }}
                />

                <div className="min-h-screen bg-light-surface text-light-on-surface font-body overflow-x-clip">
                    {/* 1. HERO SECTION with Interactive Three.js 3D Particle, Drops & Sacred Geometry Canvas */}
                    <section
                        className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-3 pb-4 lg:py-8"
                        aria-label="Featured Banners"
                        onMouseEnter={() => setIsHeroPaused(true)}
                        onMouseLeave={() => setIsHeroPaused(false)}
                    >
                        <div className="relative rounded-2xl overflow-hidden bg-light-surface-container-low border border-light-outline-variant shadow-sm">
                            {/* Three.js 3D Ambient Layer */}
                            <AyurvedaThreeScene
                                variant="hero"
                                className="absolute inset-0 w-full h-full z-0 opacity-80"
                            />

                            {heroSlide === 0 && (
                                <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center min-h-0 lg:min-h-[500px] animate-fade-in">
                                    <div className="lg:hidden relative w-full bg-[#FDFBF7]">
                                        <img
                                            src={heroSlideCopy[0].mobileImage}
                                            alt={heroSlideCopy[0].title}
                                            className="block w-full h-auto object-contain object-center"
                                        />
                                    </div>
                                    <div className="lg:col-span-7 p-4 sm:p-8 lg:p-12 pb-12 lg:pb-14 flex flex-col items-start gap-3 sm:gap-5">
                                        <div className="inline-flex items-center gap-2 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container max-w-full">
                                            <BadgeCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                                            <span className="font-label text-[10px] sm:text-label-sm tracking-wide truncate">
                                                PRANTIJ CLINIC · EST. 2020 · AYUSH GMP
                                            </span>
                                        </div>

                                        <h1 className="font-headline text-[24px] leading-8 sm:text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
                                            {heroSlideCopy[0].title}
                                        </h1>

                                        <p className="font-body text-sm sm:text-body-lg text-light-on-surface-variant text-pretty max-w-xl line-clamp-2 sm:line-clamp-none">
                                            {heroSlideCopy[0].subtitle}
                                        </p>

                                        <div className="hidden sm:flex flex-wrap items-center gap-3 sm:gap-4 text-light-on-surface">
                                            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant">
                                                <Star className="w-3.5 h-3.5 fill-light-secondary text-light-secondary" aria-hidden="true" />
                                                <span className="font-label text-label-sm tabular-nums">
                                                    4.8 ★ Verified family reviews
                                                </span>
                                            </div>
                                            <span className="font-body text-body-sm text-light-on-surface-variant">
                                                Cash on Delivery · {shippingLabel}
                                            </span>
                                        </div>

                                        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 pt-1 w-full sm:w-auto">
                                            <Link
                                                to={heroSlideCopy[0].ctaLink}
                                                className="inline-flex items-center justify-center gap-2 px-6 sm:px-7 py-3 sm:py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-150 shadow-sm"
                                            >
                                                <span>{heroSlideCopy[0].ctaText}</span>
                                            </Link>
                                            <a
                                                href="#consultation"
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    scrollToTarget('#consultation');
                                                }}
                                                className="inline-flex items-center justify-center px-6 py-3 sm:py-3.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-primary font-label text-label-lg hover:bg-light-surface-container transition-colors duration-150"
                                            >
                                                <span>{text('homeTalkCta')}</span>
                                            </a>
                                        </div>

                                        <p className="hidden sm:block font-body text-body-sm text-light-on-surface-variant">
                                            Prepared fresh weekly at Prantij Clinic · Zero synthetic fillers
                                        </p>
                                    </div>

                                    <div className="hidden lg:flex lg:col-span-5 relative items-center justify-center px-6 pb-14 lg:p-8 lg:pl-0">
                                        <div className="relative w-full max-w-[360px] sm:max-w-[380px] aspect-square rounded-xl overflow-hidden bg-[#FDFBF7] border border-light-outline-variant shadow-sm p-3">
                                            <picture>
                                                <source media="(max-width: 1023px)" srcSet={heroSlideCopy[0].mobileImage} />
                                                <img
                                                    src={heroSlideCopy[0].desktopImage}
                                                    alt={heroSlideCopy[0].title}
                                                    className="w-full h-full object-contain object-center"
                                                />
                                            </picture>
                                            <Link
                                                to={`/product/${suvarnaprashanDrop._id}`}
                                                onMouseEnter={() => prefetchProductDetail(suvarnaprashanDrop._id, suvarnaprashanDrop)}
                                                onClick={() => seedProductPreview(suvarnaprashanDrop)}
                                                className="flex absolute bottom-3 left-3 right-3 items-center justify-between gap-3 rounded-lg bg-light-surface-container-lowest text-light-on-surface px-3.5 py-2.5 border border-light-outline-variant shadow-sm hover:bg-light-surface-container-low transition-colors duration-150"
                                            >
                                                <div className="flex flex-col min-w-0">
                                                    <span className="font-title text-sm sm:text-title-md text-light-on-surface truncate">
                                                        Suvarnaprashan Drops
                                                    </span>
                                                    <span className="font-body text-body-sm text-light-on-surface-variant truncate">
                                                        15 ml · {heroDropMonthly}+ families ordered this month
                                                    </span>
                                                </div>
                                                <span className="inline-flex items-center gap-1 font-label text-label-md text-light-primary tabular-nums pl-2 border-l border-light-outline-variant shrink-0">
                                                    ₹{heroDropPrice.toLocaleString('en-IN')} <ArrowRight className="w-4 h-4" aria-hidden="true" />
                                                </span>
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {heroSlide === 1 && (
                                <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center min-h-0 lg:min-h-[500px] animate-fade-in">
                                    <div className="lg:hidden relative w-full bg-[#FDFBF7]">
                                        <img
                                            src={heroSlideCopy[1].mobileImage}
                                            alt={heroSlideCopy[1].title}
                                            className="block w-full h-auto object-contain object-center"
                                        />
                                    </div>
                                    <div className="lg:col-span-7 p-4 sm:p-8 lg:p-12 pb-12 lg:pb-14 flex flex-col items-start gap-3 sm:gap-5">
                                        <div className="inline-flex items-center gap-2 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container max-w-full">
                                            <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                                            <span className="font-label text-[10px] sm:text-label-sm truncate">
                                                HAIR CARE · ROSEMARY + SAFFRON
                                            </span>
                                        </div>

                                        <h2 className="font-headline text-[24px] leading-8 sm:text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
                                            {heroSlideCopy[1].title}
                                        </h2>

                                        <p className="font-body text-sm sm:text-body-lg text-light-on-surface-variant text-pretty max-w-xl line-clamp-2 sm:line-clamp-none">
                                            {heroSlideCopy[1].subtitle}
                                        </p>

                                        <div className="flex flex-wrap items-center gap-3 pt-1 w-full sm:w-auto">
                                            <Link
                                                to={heroSlideCopy[1].ctaLink}
                                                onMouseEnter={() => prefetchProductDetail(rosemaryOil._id, rosemaryOil)}
                                                onClick={() => seedProductPreview(rosemaryOil)}
                                                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 px-7 py-3 sm:py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-150 shadow-sm"
                                            >
                                                <span>{heroSlideCopy[1].ctaText}</span>
                                            </Link>
                                        </div>
                                    </div>

                                    <div className="hidden lg:flex lg:col-span-5 relative items-center justify-center px-6 pb-14 lg:p-8 lg:pl-0">
                                        <div className="relative w-full max-w-[360px] sm:max-w-[400px] aspect-square rounded-xl overflow-hidden bg-[#FDFBF7] border border-light-outline-variant shadow-sm p-3">
                                            <picture>
                                                <source media="(max-width: 1023px)" srcSet={heroSlideCopy[1].mobileImage} />
                                                <img
                                                    src={heroSlideCopy[1].desktopImage}
                                                    alt={heroSlideCopy[1].title}
                                                    className="w-full h-full object-contain object-center"
                                                />
                                            </picture>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {heroSlide === 2 && (
                                <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center min-h-0 lg:min-h-[500px] animate-fade-in">
                                    <div className="lg:hidden relative w-full bg-[#FDFBF7]">
                                        <img
                                            src={heroSlideCopy[2].mobileImage}
                                            alt={heroSlideCopy[2].title}
                                            className="block w-full h-auto object-contain object-center"
                                        />
                                    </div>
                                    <div className="lg:col-span-7 p-4 sm:p-8 lg:p-12 pb-12 lg:pb-14 flex flex-col items-start gap-3 sm:gap-5">
                                        <div className="inline-flex items-center gap-2 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container max-w-full">
                                            <Baby className="w-4 h-4 shrink-0" aria-hidden="true" />
                                            <span className="font-label text-[10px] sm:text-label-sm truncate">
                                                CHILD CARE · SUVARNA BHASMA
                                            </span>
                                        </div>

                                        <h2 className="font-headline text-[24px] leading-8 sm:text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
                                            {heroSlideCopy[2].title}
                                        </h2>

                                        <p className="font-body text-sm sm:text-body-lg text-light-on-surface-variant text-pretty max-w-xl line-clamp-2 sm:line-clamp-none">
                                            {heroSlideCopy[2].subtitle}
                                        </p>

                                        <div className="flex flex-wrap items-center gap-3 pt-1 w-full sm:w-auto">
                                            <Link
                                                to={heroSlideCopy[2].ctaLink}
                                                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 px-7 py-3 sm:py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-150 shadow-sm"
                                            >
                                                <span>{heroSlideCopy[2].ctaText}</span>
                                            </Link>
                                        </div>
                                    </div>

                                    <div className="hidden lg:flex lg:col-span-5 relative items-center justify-center px-6 pb-14 lg:p-8 lg:pl-0">
                                        <div className="relative w-full max-w-[360px] sm:max-w-[400px] aspect-square rounded-xl overflow-hidden bg-[#FDFBF7] border border-light-outline-variant shadow-sm p-3">
                                            <picture>
                                                <source media="(max-width: 1023px)" srcSet={heroSlideCopy[2].mobileImage} />
                                                <img
                                                    src={heroSlideCopy[2].desktopImage}
                                                    alt={heroSlideCopy[2].title}
                                                    className="w-full h-full object-contain object-center"
                                                />
                                            </picture>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* 1 to 3 Banner Selector Indicators */}
                            <div className="absolute bottom-3 left-4 sm:bottom-4 sm:left-8 lg:left-12 z-20 flex items-center gap-2 px-3 py-1.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant shadow-sm">
                                {[0, 1, 2].map((idx) => (
                                    <button
                                        key={idx}
                                        type="button"
                                        onClick={() => setHeroSlide(idx)}
                                        aria-label={`Show Banner ${idx + 1}`}
                                        className={
                                            heroSlide === idx
                                                ? 'w-7 h-2 rounded-full bg-stitch-gold transition-all duration-300 cursor-pointer'
                                                : 'w-2 h-2 rounded-full bg-light-on-surface/35 hover:bg-light-on-surface/60 transition-all duration-300 cursor-pointer'
                                        }
                                    />
                                ))}
                            </div>

                            <button
                                type="button"
                                onClick={() => setHeroSlide((prev) => (prev + 2) % 3)}
                                aria-label="Previous banner"
                                className="hidden sm:flex absolute bottom-4 right-14 z-20 w-8 h-8 rounded-full bg-light-surface-container-lowest border border-light-outline-variant items-center justify-center text-light-on-surface hover:bg-light-surface-container transition-colors cursor-pointer"
                            >
                                <ChevronLeft className="w-4 h-4" />
                            </button>
                            <button
                                type="button"
                                onClick={() => setHeroSlide((prev) => (prev + 1) % 3)}
                                aria-label="Next banner"
                                className="hidden sm:flex absolute bottom-4 right-4 z-20 w-8 h-8 rounded-full bg-light-surface-container-lowest border border-light-outline-variant items-center justify-center text-light-on-surface hover:bg-light-surface-container transition-colors cursor-pointer"
                            >
                                <ChevronRight className="w-4 h-4" />
                            </button>

                            {/* Smooth Organic Wave Ribbon inside bottom edge of Hero Banner */}
                            <AyurvedicWave
                                height={42}
                                waves={HERO_INNER_WAVES}
                                className="absolute bottom-0 left-0 right-0 z-[5] opacity-90 hidden lg:block"
                            />
                        </div>
                    </section>

                    {/* 2. SCROLLING AYURVEDIC TRUST RIBBON */}
                    <section
                        className="bg-light-primary text-light-on-primary py-2.5 overflow-hidden border-y border-light-on-primary/15"
                        aria-label="Hridved Quality Promises"
                    >
                        <div className="trust-marquee-track items-center gap-10 px-4">
                            {[0, 1].map((dupIdx) => (
                                <div
                                    key={dupIdx}
                                    aria-hidden={dupIdx === 1}
                                    className="flex items-center gap-8 sm:gap-10 shrink-0"
                                >
                                    {TRUST_MARQUEE_ITEMS.map((item) => (
                                        <div key={`${dupIdx}-${item.label}`} className="flex items-center gap-8 sm:gap-10 shrink-0">
                                            <span className="inline-flex items-center gap-2 font-label text-label-md text-light-on-primary whitespace-nowrap">
                                                {item.icon === 'stethoscope' && <Stethoscope className="w-4 h-4 text-stitch-gold" aria-hidden="true" />}
                                                {item.icon === 'baby' && <Baby className="w-4 h-4 text-stitch-gold" aria-hidden="true" />}
                                                {item.icon === 'sparkles' && <Sparkles className="w-4 h-4 text-stitch-gold" aria-hidden="true" />}
                                                {item.icon === 'flask' && <FlaskConical className="w-4 h-4 text-stitch-gold" aria-hidden="true" />}
                                                {item.icon === 'badge' && <BadgeCheck className="w-4 h-4 text-stitch-gold" aria-hidden="true" />}
                                                <span>{item.label}</span>
                                            </span>
                                            <span className="text-stitch-gold" aria-hidden="true">•</span>
                                        </div>
                                    ))}
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* 3. TRUST BAR (Buyer Assurances) */}
                    <section className="border-b border-light-outline-variant bg-light-surface-container-low">
                        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
                            <div className="flex items-center gap-3">
                                <ShieldCheck className="w-6 h-6 sm:w-7 sm:h-7 text-light-primary shrink-0" aria-hidden="true" />
                                <div className="flex flex-col min-w-0">
                                    <span className="font-title text-[12px] sm:text-title-md text-light-on-surface tabular-nums">
                                        4.8 ★ Verified Rating
                                    </span>
                                    <span className="font-body text-[11px] sm:text-body-sm text-light-on-surface-variant">
                                        Verified buyer reviews
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                <Banknote className="w-6 h-6 sm:w-7 sm:h-7 text-light-primary shrink-0" aria-hidden="true" />
                                <div className="flex flex-col min-w-0">
                                    <span className="font-title text-[12px] sm:text-title-md text-light-on-surface">
                                        Cash on Delivery
                                    </span>
                                    <span className="font-body text-[11px] sm:text-body-sm text-light-on-surface-variant">
                                        Pay safely at your doorstep
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                <RotateCcw className="w-6 h-6 sm:w-7 sm:h-7 text-light-primary shrink-0" aria-hidden="true" />
                                <div className="flex flex-col min-w-0">
                                    <span className="font-title text-[12px] sm:text-title-md text-light-on-surface">
                                        7-Day Easy Returns
                                    </span>
                                    <span className="font-body text-[11px] sm:text-body-sm text-light-on-surface-variant">
                                        100% money-back promise
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                <FlaskConical className="w-6 h-6 sm:w-7 sm:h-7 text-light-primary shrink-0" aria-hidden="true" />
                                <div className="flex flex-col min-w-0">
                                    <span className="font-title text-[12px] sm:text-title-md text-light-on-surface">
                                        Ayush GMP &amp; Lab Tested
                                    </span>
                                    <span className="font-body text-[11px] sm:text-body-sm text-light-on-surface-variant">
                                        Zero heavy metals · {shippingLabel}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* 4. SHOP BY CONCERN (compact circular categories) */}
                    <ScrollReveal>
                        <section id="shop" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7">
                            <div className="flex items-end justify-between gap-4 mb-4">
                                <h2 className="font-headline text-xl sm:text-headline-md text-light-on-surface">
                                    {text('homeConcernTitle')}
                                </h2>
                                <Link
                                    to="/shop"
                                    className="font-label text-label-lg text-light-primary hover:underline inline-flex items-center gap-1 shrink-0"
                                >
                                    <span>{text('homeConcernCta')}</span>
                                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                                </Link>
                            </div>

                            <div className="flex gap-4 overflow-x-auto pb-1 lg:grid lg:grid-cols-4 lg:overflow-visible">
                                {displayCategories.map((cat) => (
                                    <Link
                                        key={cat._id || cat.name}
                                        to={`/shop?category=${encodeURIComponent(cat.name)}`}
                                        className="group flex min-w-[84px] flex-col items-center gap-2 lg:min-w-0"
                                    >
                                        <div className="h-16 w-16 overflow-hidden rounded-full border border-light-outline-variant bg-light-surface-container sm:h-20 sm:w-20">
                                            <img
                                                src={cat.image}
                                                alt={cat.alt || cat.name}
                                                loading="lazy"
                                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                            />
                                        </div>
                                        <h3 className="max-w-[92px] truncate text-center font-label text-[12px] leading-4 text-light-on-surface sm:text-label-md">
                                            {cat.name}
                                        </h3>
                                    </Link>
                                ))}
                            </div>
                        </section>
                    </ScrollReveal>

                    {/* 6. LOVED BY FAMILIES */}
                    <ScrollReveal delay={0.05}>
                        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
                            <div className="flex items-end justify-between gap-4 mb-6">
                                <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-light-on-surface">
                                    {text('homeProductsTitle')}
                                </h2>
                                <Link
                                    to="/shop"
                                    className="font-label text-label-lg text-light-primary hover:underline inline-flex items-center gap-1 shrink-0"
                                >
                                    <span>{text('homeProductsCta')}</span>
                                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                                </Link>
                            </div>

                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 items-stretch">
                                {displayBestsellers.map((product, idx) => {
                                    const price = Number(product.price) || 0;
                                    const mrp = Number(product.mrp) || price;
                                    const discountPct = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;
                                    const rating = Number(product.rating) > 0 ? Number(product.rating).toFixed(1) : '4.8';
                                    const monthlySold = Number(product.monthlySoldCount) || Number(product.numReviews) || 180;
                                    const badgeLabel =
                                        product.badgeText ||
                                        (idx === 0 ? 'Best Seller' : idx === 2 ? 'Pure Saffron' : 'Hridved Assured');
                                    const highlightTags = getProductHighlights(product);
                                    const imgId = `bestseller-img-${product._id}`;
                                    const isAdded = addedProductId === product._id;

                                    return (
                                        <article
                                            key={product._id}
                                            className="group h-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden flex flex-col justify-between hover:-translate-y-1 hover:shadow-lg transition-all duration-300"
                                        >
                                            <div className="p-1.5 sm:p-2 pb-0">
                                                <Link
                                                    to={`/product/${product._id}`}
                                                    onMouseEnter={() => prefetchProductDetail(product._id, product)}
                                                    onTouchStart={() => prefetchProductDetail(product._id, product)}
                                                    onClick={() => seedProductPreview(product)}
                                                    className="relative block aspect-square w-full bg-[#FDFBF7] overflow-hidden rounded-xl"
                                                >
                                                    <img
                                                        id={imgId}
                                                        src={resolveSrc(getResponsiveProductImage(product) || product.image)}
                                                        alt={product.name}
                                                        loading="lazy"
                                                        className="w-full h-full object-cover object-center"
                                                    />
                                                    <span className="absolute top-3 left-3 hidden md:inline-flex px-2.5 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                                                        {badgeLabel}
                                                    </span>
                                                    {discountPct > 0 && (
                                                        <span className="absolute top-3 right-3 hidden md:inline-flex px-2.5 py-1 rounded-full bg-light-surface-container-lowest/95 border border-light-outline-variant text-light-primary font-label text-label-sm">
                                                            {discountPct}% OFF
                                                        </span>
                                                    )}
                                                </Link>

                                                <div className="px-2.5 sm:px-4 pt-2.5 sm:pt-3.5 pb-1 flex flex-col gap-1.5 min-w-0">
                                                    <Link
                                                        to={`/product/${product._id}`}
                                                        onMouseEnter={() => prefetchProductDetail(product._id, product)}
                                                        onClick={() => seedProductPreview(product)}
                                                        className="hover:text-light-primary transition-colors"
                                                    >
                                                        <h3 className="font-title text-[13px] sm:text-title-md text-light-on-surface line-clamp-2 sm:truncate">
                                                            {product.shortName || product.name}
                                                        </h3>
                                                    </Link>

                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-sm bg-light-primary/10 border border-light-primary/20 text-light-primary font-label text-[11px] sm:text-label-sm tabular-nums">
                                                            {rating} <Star className="w-3 h-3 fill-light-primary text-light-primary" aria-hidden="true" />
                                                        </span>
                                                        <span className="hidden sm:inline font-body text-body-sm text-light-on-surface-variant tabular-nums">
                                                            ({monthlySold}+ bought this month)
                                                        </span>
                                                    </div>

                                                    <div className="hidden sm:flex flex-wrap gap-1.5 pt-1">
                                                        {highlightTags.map((tag) => (
                                                            <span
                                                                key={tag}
                                                                className="px-2 py-0.5 rounded bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-on-surface-variant"
                                                            >
                                                                {tag}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>

                                            <footer className="px-2.5 sm:px-4 pb-3 sm:pb-4 pt-2 sm:pt-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                                                <div className="flex items-baseline gap-1.5">
                                                    <span className="font-title text-sm sm:text-title-md text-light-on-surface tabular-nums">
                                                        ₹{price.toLocaleString('en-IN')}
                                                    </span>
                                                    {mrp > price && (
                                                        <span className="font-body text-[11px] sm:text-body-sm text-light-on-surface-variant line-through tabular-nums">
                                                            ₹{mrp.toLocaleString('en-IN')}
                                                        </span>
                                                    )}
                                                </div>

                                                <button
                                                    type="button"
                                                    disabled={product.countInStock === 0}
                                                    onClick={(e) => handleAddProduct(e, product, imgId)}
                                                    className={`w-full sm:w-auto px-4 py-2 rounded-full font-label text-[12px] sm:text-label-md transition-colors duration-150 cursor-pointer disabled:opacity-50 ${
                                                        isAdded
                                                            ? 'bg-emerald-700 text-white'
                                                            : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                                                    }`}
                                                >
                                                    {product.countInStock === 0 ? (
                                                        'Sold Out'
                                                    ) : isAdded ? (
                                                        <span className="inline-flex items-center gap-1">
                                                            Added <Check className="w-3.5 h-3.5" />
                                                        </span>
                                                    ) : (
                                                        'Add'
                                                    )}
                                                </button>
                                            </footer>
                                        </article>
                                    );
                                })}
                            </div>
                        </section>
                    </ScrollReveal>

                    {localStores.isVisible && localStores.items.length > 0 && (
                    <ScrollReveal>
                        <section id="local-stores" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14 scroll-mt-24">
                            <div className="flex flex-col gap-1 mb-6">
                                <span className="font-label text-label-sm text-light-secondary uppercase tracking-wider inline-flex items-center gap-1.5">
                                    <MapPin className="w-3.5 h-3.5" aria-hidden="true" /> Local Availability
                                </span>
                                <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-light-on-surface">
                                    {localStores.title}
                                </h2>
                                <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
                                    {localStores.subtitle}
                                </p>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
                                {localStores.items.map((store, idx) => (
                                    <article
                                        key={`${store.name}-${idx}`}
                                        className="rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden flex flex-col"
                                    >
                                        {store.image && (
                                            <img
                                                src={getImageUrl(store.image)}
                                                alt={store.name}
                                                loading="lazy"
                                                className="w-full h-40 object-cover"
                                            />
                                        )}
                                        <div className="p-5 flex flex-col gap-2 flex-1">
                                            <span className="font-label text-label-sm text-light-secondary uppercase tracking-wider">
                                                {store.city}
                                            </span>
                                            <h3 className="font-title text-title-md text-light-on-surface">
                                                {store.name}
                                            </h3>
                                            <p className="font-body text-body-sm text-light-on-surface-variant">
                                                {store.address}
                                            </p>
                                            {store.hours && (
                                                <p className="font-body text-body-sm text-light-on-surface">
                                                    {store.hours}
                                                </p>
                                            )}
                                            {store.phone && (
                                                <a href={`tel:${store.phone.replace(/\s+/g, '')}`} className="font-label text-label-md text-light-primary">
                                                    {store.phone}
                                                </a>
                                            )}
                                            {store.mapUrl && (
                                                <a
                                                    href={store.mapUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="mt-auto inline-flex items-center gap-1 font-label text-label-md text-light-primary hover:underline"
                                                >
                                                    Get Directions
                                                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                                                </a>
                                            )}
                                        </div>
                                    </article>
                                ))}
                            </div>
                        </section>
                    </ScrollReveal>
                    )}

                    <Suvarnaprashan3DStory
                        product={suvarnaprashanDrop}
                        onAddToCart={(e, prod) => handleAddProduct(e, prod)}
                    />

                    {/* 7. FAMILY VALUE COMBOS */}
                    <ScrollReveal delay={0.05}>
                        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
                            <div className="flex items-end justify-between gap-4 mb-6">
                                <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-light-on-surface">
                                    {text('homeCombosTitle')}
                                </h2>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
                                {valueCombos.map((combo) => {
                                    const savings = Math.max(0, combo.displayMrp - combo.displayPrice);
                                    const isAdded = addedComboId === combo.id;
                                    return (
                                        <article
                                            key={combo.id}
                                            className="rounded-xl bg-light-surface-container-low border border-light-outline-variant overflow-hidden flex flex-col sm:flex-row items-stretch"
                                        >
                                            <img
                                                src={combo.image}
                                                alt={combo.title}
                                                loading="lazy"
                                                className="w-full sm:w-52 md:w-56 h-52 sm:h-auto object-contain object-center bg-[#FDFBF7] shrink-0 p-3"
                                            />
                                            <div className="flex-1 min-w-0 p-5 sm:p-6 flex flex-col justify-between gap-3">
                                                <div className="flex flex-col gap-1.5">
                                                    <span className="inline-flex self-start px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                                                        {savings > 0 ? `Save ₹${savings.toLocaleString('en-IN')}` : 'Family Value Duo'}
                                                    </span>
                                                    <h3 className="font-headline text-xl sm:text-headline-md text-light-on-surface truncate">
                                                        {combo.title}
                                                    </h3>
                                                    <p className="font-body text-body-sm text-light-on-surface-variant">
                                                        {combo.subtitle}
                                                    </p>
                                                </div>

                                                <div className="flex items-center justify-between gap-2 pt-2">
                                                    <div className="flex items-baseline gap-2">
                                                        <span className="font-title text-title-lg text-light-on-surface tabular-nums">
                                                            ₹{combo.displayPrice.toLocaleString('en-IN')}
                                                        </span>
                                                        {combo.displayMrp > combo.displayPrice && (
                                                            <span className="font-body text-body-sm text-light-on-surface-variant line-through tabular-nums">
                                                                ₹{combo.displayMrp.toLocaleString('en-IN')}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleAddCombo(combo)}
                                                        className={`px-5 py-2.5 rounded-full font-label text-label-md transition-colors duration-150 cursor-pointer shrink-0 ${
                                                            isAdded
                                                                ? 'bg-emerald-700 text-white'
                                                                : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                                                        }`}
                                                    >
                                                        {isAdded ? 'Added Duo ✓' : 'Add Combo'}
                                                    </button>
                                                </div>
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        </section>
                    </ScrollReveal>

                    {/* 8. BUILD YOUR OWN FAMILY WELLNESS BOX */}
                    <ScrollReveal delay={0.05}>
                        <section id="build-bundle" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 scroll-mt-24">
                            <div className="relative rounded-2xl overflow-hidden bg-light-surface-container-low border border-light-outline-variant p-5 sm:p-8 pb-10 sm:pb-12">
                                <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
                                    <div className="flex flex-col gap-1">
                                        <span className="font-label text-label-sm text-light-secondary uppercase tracking-wider">
                                            Custom Family Ritual • Extra 15% Off
                                        </span>
                                        <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-light-on-surface">
                                            Build Your Family Wellness Box
                                        </h2>
                                        <p className="font-body text-body-md text-light-on-surface-variant">
                                            Pick any 3 Hridved formulations below and save an instant 15% with free Prantij clinic dispatch.
                                        </p>
                                    </div>

                                    <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-4 px-4 py-3 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant">
                                        <div className="flex flex-col">
                                            <span className="font-title text-title-md text-light-on-surface tabular-nums">
                                                {selectedBundleItems.length} / 3 Selected
                                            </span>
                                            <span className="font-body text-body-sm text-light-primary tabular-nums">
                                                {selectedBundleItems.length > 0
                                                    ? `Box Total: ₹${bundleFinalTotal.toLocaleString('en-IN')} (Save ₹${bundleDiscount.toLocaleString('en-IN')})`
                                                    : 'Select any 3 products for 15% off'}
                                            </span>
                                        </div>
                                        <button
                                            type="button"
                                            disabled={selectedBundleItems.length === 0}
                                            onClick={handleAddBundleToBag}
                                            className={`px-5 py-2.5 rounded-full font-label text-label-md transition-colors duration-150 shrink-0 cursor-pointer disabled:opacity-50 ${
                                                bundleAddedFlash
                                                    ? 'bg-emerald-700 text-white'
                                                    : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                                            }`}
                                        >
                                            {bundleAddedFlash ? 'Box Added ✓' : 'Add Box to Bag'}
                                        </button>
                                    </div>
                                </div>

                                <div className="relative z-10 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
                                    {bundleCatalog.map((item) => {
                                        const isSelected = bundleSelectedIds.includes(item.id);
                                        return (
                                            <div
                                                key={item.id}
                                                className={`rounded-xl bg-light-surface-container-lowest p-4 flex flex-col justify-between gap-3 transition-colors ${
                                                    isSelected
                                                        ? 'border-2 border-light-primary'
                                                        : 'border border-light-outline-variant'
                                                }`}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <img
                                                        src={item.image}
                                                        alt={item.title}
                                                        loading="lazy"
                                                        className="w-16 h-16 rounded-lg object-contain object-center bg-[#FDFBF7] shrink-0 p-1"
                                                    />
                                                    <div className="min-w-0">
                                                        <h3 className="font-title text-title-md text-light-on-surface truncate">
                                                            {item.title}
                                                        </h3>
                                                        <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                                                            ₹{item.price.toLocaleString('en-IN')} • {item.subtitle}
                                                        </p>
                                                    </div>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => toggleBundleItem(item.id)}
                                                    className={
                                                        isSelected
                                                            ? 'w-full py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-md transition-colors duration-150 cursor-pointer'
                                                            : 'w-full py-2 rounded-full border border-light-outline-variant bg-light-surface-container-low text-light-primary font-label text-label-md hover:bg-light-surface-container transition-colors duration-150 cursor-pointer'
                                                    }
                                                >
                                                    {isSelected ? 'Added in Box ✓' : '+ Add to Box'}
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                                <AyurvedicWave
                                    height={34}
                                    waves={HERO_INNER_WAVES}
                                    className="absolute bottom-0 left-0 right-0 z-0 opacity-85"
                                />
                            </div>
                        </section>
                    </ScrollReveal>

                    {/* FLUID CANVAS WAVE DIVIDER into Vaidya Consultation & Family Stories */}
                    <AyurvedicWave height={64} waves={GOLD_SOFT_WAVES} />

                    {/* 9. HUMAN VAIDYA GUIDANCE & CLIENT TRUST PROMISES */}
                    {consultation.isVisible && (
                    <section id="consultation" className="bg-light-surface-container-low pt-8 pb-12 scroll-mt-24">
                        <ScrollReveal className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-6">
                            {/* 4-Promise Client Trust Solver (Human Editorial Craft) */}
                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                                {consultation.promises.map((promise) => (
                                    <div
                                        key={promise.num}
                                        className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-4 sm:p-5 flex flex-col gap-1.5 hover:-translate-y-0.5 hover:shadow-md transition-all duration-300"
                                    >
                                        <span className="font-mono text-xs text-light-secondary tracking-widest">
                                            PROMISE {promise.num}
                                        </span>
                                        <h3 className="font-headline text-lg text-light-on-surface">
                                            {promise.title}
                                        </h3>
                                        <p className="font-body text-body-sm text-light-on-surface-variant">
                                            {promise.desc}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-5 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center shadow-sm">
                                <div className="lg:col-span-5 rounded-xl overflow-hidden border border-light-outline-variant bg-light-surface-container-lowest flex flex-col">
                                    <div className="relative w-full aspect-[4/3] overflow-hidden bg-light-surface-container">
                                        <img
                                            src={getImageUrl(consultation.image)}
                                            alt={consultation.title}
                                            loading="lazy"
                                            className="w-full h-full object-cover object-top"
                                        />
                                        <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-surface-container-lowest/95 border border-light-outline-variant text-light-primary font-label text-[11px] shadow-sm">
                                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                            {consultation.badge}
                                        </div>
                                    </div>
                                    <div className="relative z-10 px-4 py-3 flex items-center justify-between gap-3 border-t border-light-outline-variant bg-light-surface-container-lowest">
                                        <span className="font-title text-sm sm:text-title-md text-light-on-surface">
                                            {consultation.title}
                                        </span>
                                        <span className="font-body text-body-sm text-light-on-surface-variant shrink-0">
                                            {consultation.subtitle}
                                        </span>
                                    </div>
                                </div>

                                <div className="lg:col-span-7 flex flex-col items-start gap-4 sm:gap-5">
                                    <div className="flex flex-col gap-2">
                                        <span className="font-label text-label-md text-light-secondary">
                                            {consultation.hours}
                                        </span>
                                        <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-light-on-surface text-balance">
                                            {consultation.heading}
                                        </h2>
                                        <p className="font-body text-body-md text-light-on-surface-variant max-w-prose text-pretty">
                                            {consultation.description}
                                        </p>
                                        <blockquote className="mt-1 pl-3.5 border-l-2 border-stitch-gold font-headline italic text-body-md text-light-on-surface/90">
                                            {consultation.quote}
                                        </blockquote>
                                    </div>

                                    <div className="flex flex-wrap gap-2" role="group" aria-label="Select health concern">
                                        {vaidyaConcerns.map((concern) => {
                                            const isSelected = selectedConcern === concern;
                                            return (
                                                <button
                                                    key={concern}
                                                    type="button"
                                                    aria-pressed={isSelected}
                                                    onClick={() => setSelectedConcern(concern)}
                                                    className={
                                                        isSelected
                                                            ? 'px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-md transition-colors duration-150 cursor-pointer'
                                                            : 'px-4 py-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-md hover:bg-light-surface-container transition-colors duration-150 cursor-pointer'
                                                    }
                                                >
                                                    {concern}
                                                </button>
                                            );
                                        })}
                                    </div>

                                    <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-1">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setShowCallbackForm((v) => !v);
                                                setCallbackStatus('idle');
                                                setCallbackMsg('');
                                            }}
                                            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-150 cursor-pointer"
                                        >
                                            <Phone className="w-4 h-4" aria-hidden="true" />
                                            <span>{consultation.ctaText}</span>
                                        </button>

                                        <a
                                            href={whatsappUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-primary font-label text-label-lg hover:bg-light-surface-container transition-colors duration-150"
                                        >
                                            <MessageCircle className="w-4 h-4" aria-hidden="true" />
                                            <span>{consultation.ctaLink}</span>
                                        </a>
                                    </div>

                                    {showCallbackForm && (
                                        <form
                                            onSubmit={handleCallbackSubmit}
                                            className="w-full mt-1 p-4 rounded-xl bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-3"
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="font-label text-label-md text-light-on-surface">
                                                    Concern: <span className="text-light-primary">{selectedConcern}</span>
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => setShowCallbackForm(false)}
                                                    className="text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
                                                    aria-label="Close form"
                                                >
                                                    <X className="w-4 h-4" />
                                                </button>
                                            </div>
                                            <div className="flex flex-col sm:flex-row gap-2.5">
                                                <input
                                                    type="text"
                                                    placeholder="Your Name"
                                                    value={callbackName}
                                                    onChange={(e) => setCallbackName(e.target.value)}
                                                    className="flex-1 px-3.5 py-2.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                                                    required
                                                />
                                                <input
                                                    type="tel"
                                                    placeholder="10-Digit Mobile Number"
                                                    value={callbackPhone}
                                                    onChange={(e) => setCallbackPhone(e.target.value)}
                                                    className="flex-1 px-3.5 py-2.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                                                    required
                                                />
                                                <button
                                                    type="submit"
                                                    disabled={callbackStatus === 'loading'}
                                                    className="px-5 py-2.5 rounded-lg bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors cursor-pointer disabled:opacity-50"
                                                >
                                                    {callbackStatus === 'loading' ? 'Sending...' : 'Confirm'}
                                                </button>
                                            </div>
                                            {callbackStatus === 'success' && (
                                                <p className="text-body-sm text-emerald-700 font-medium flex items-center gap-1.5">
                                                    <CheckCircle2 className="w-4 h-4 shrink-0" /> {callbackMsg}
                                                </p>
                                            )}
                                            {callbackStatus === 'error' && (
                                                <p className="text-body-sm text-red-600 font-medium">{callbackMsg}</p>
                                            )}
                                        </form>
                                    )}
                                </div>
                            </div>
                        </ScrollReveal>
                    </section>
                    )}

                    <AyurvedicWave height={56} bgColor="#F5F2EB" waves={SURFACE_WAVES} />

                    {/* 10. CLIENT ATTACHMENT SECTION: Family Stories, Photo Wall & Story Attachment */}
                    {trustWall.isVisible && (
                    <ScrollReveal>
                        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-14">
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                                <div className="lg:col-span-5 flex flex-col gap-4">
                                    <div className="relative rounded-xl overflow-hidden border border-light-outline-variant">
                                        <img
                                            src={getImageUrl(trustWall.image)}
                                            alt={trustWall.imageAlt}
                                            loading="lazy"
                                            className="w-full aspect-[4/3] object-cover"
                                        />
                                        <div className="absolute bottom-3 left-3 right-3 px-3.5 py-2 rounded-lg bg-light-surface-container-lowest/95 border border-light-outline-variant flex items-center justify-between gap-2">
                                            <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-primary">
                                                <Heart className="w-3.5 h-3.5 fill-light-primary text-light-primary" aria-hidden="true" />
                                                {trustWall.repeatRate}
                                            </span>
                                            <span className="font-body text-body-sm text-light-on-surface-variant">
                                                {trustWall.repeatSub}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-5 flex items-center justify-between gap-4 sm:gap-6">
                                        <div className="flex flex-col shrink-0">
                                            <div className="flex items-baseline gap-1.5">
                                                <span className="font-headline text-display-md-mobile sm:text-display-md text-light-on-surface tabular-nums">
                                                    {trustWall.rating}
                                                </span>
                                                <Star className="w-6 h-6 fill-light-secondary text-light-secondary" aria-hidden="true" />
                                            </div>
                                            <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                                                {trustWall.buyers}
                                            </span>
                                        </div>

                                        <div className="flex-1 flex flex-col gap-1.5">
                                            {trustWall.bars.map((row) => (
                                                <div key={row.label} className="flex items-center gap-2">
                                                    <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums w-6">
                                                        {row.label}
                                                    </span>
                                                    <div className="flex-1 h-2 rounded-full bg-light-surface-container overflow-hidden">
                                                        <div
                                                            className="h-full rounded-full bg-light-primary"
                                                            style={{ width: row.pct }}
                                                        />
                                                    </div>
                                                    <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums w-8 text-right">
                                                        {row.pct}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <div className="lg:col-span-7 flex flex-col gap-5">
                                    <div className="flex flex-wrap items-end justify-between gap-3">
                                        <div className="flex flex-col gap-1">
                                            <span className="font-label text-label-sm text-light-secondary uppercase tracking-wider">
                                                {trustWall.title}
                                            </span>
                                            <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-light-on-surface">
                                                {trustWall.subtitle}
                                            </h2>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => setStoryFilter('all')}
                                                className={`px-3 py-1.5 rounded-full font-label text-label-sm cursor-pointer transition-colors ${
                                                    storyFilter === 'all'
                                                        ? 'bg-light-primary text-light-on-primary'
                                                        : 'bg-light-surface-container-low border border-light-outline-variant text-light-on-surface'
                                                }`}
                                            >
                                                All Stories
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setStoryFilter('photo')}
                                                className={`px-3 py-1.5 rounded-full font-label text-label-sm cursor-pointer transition-colors inline-flex items-center gap-1 ${
                                                    storyFilter === 'photo'
                                                        ? 'bg-light-primary text-light-on-primary'
                                                        : 'bg-light-surface-container-low border border-light-outline-variant text-light-on-surface'
                                                }`}
                                            >
                                                <Camera className="w-3.5 h-3.5" aria-hidden="true" /> With Photos
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setShowStoryForm((v) => !v)}
                                                className="px-3.5 py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm hover:brightness-95 transition cursor-pointer"
                                            >
                                                + Attach Your Review
                                            </button>
                                        </div>
                                    </div>

                                    {showStoryForm && (
                                        <form
                                            onSubmit={handleStorySubmit}
                                            className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-4 flex flex-col gap-3"
                                        >
                                            <div className="flex items-center justify-between">
                                                <span className="font-title text-sm text-light-on-surface">
                                                    Share Your Family’s Hridved Experience
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => setShowStoryForm(false)}
                                                    className="text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
                                                >
                                                    <X className="w-4 h-4" />
                                                </button>
                                            </div>
                                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                                                <input
                                                    type="text"
                                                    placeholder="Your Name"
                                                    value={storyName}
                                                    onChange={(e) => setStoryName(e.target.value)}
                                                    className="px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-body-sm"
                                                    required
                                                />
                                                <input
                                                    type="text"
                                                    placeholder="City (e.g. Surat)"
                                                    value={storyCity}
                                                    onChange={(e) => setStoryCity(e.target.value)}
                                                    className="px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-body-sm"
                                                />
                                                <select
                                                    value={storyProduct}
                                                    onChange={(e) => setStoryProduct(e.target.value)}
                                                    className="px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-body-sm"
                                                >
                                                    <option value="Suvarnaprashan Drop 15ml">Suvarnaprashan Drop 15ml</option>
                                                    <option value="Rosemary + Saffron Hair Oil">Rosemary + Saffron Hair Oil</option>
                                                    <option value="Kumkumadi Tailam 20ml">Kumkumadi Tailam 20ml</option>
                                                    <option value="Tibet Shilajit Resin 25g">Tibet Shilajit Resin 25g</option>
                                                </select>
                                            </div>
                                            <textarea
                                                rows={2}
                                                placeholder="Write how this formulation helped your family..."
                                                value={storyQuote}
                                                onChange={(e) => setStoryQuote(e.target.value)}
                                                className="px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-body-sm"
                                                required
                                            />
                                            <div className="flex flex-wrap items-center justify-between gap-3">
                                                <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-label-sm text-light-on-surface cursor-pointer hover:bg-light-surface-container">
                                                    <Camera className="w-3.5 h-3.5 text-light-primary" />
                                                    <span>{storyPhotoPreview ? 'Photo Attached ✓' : 'Attach Family Photo'}</span>
                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        onChange={handleStoryPhotoChange}
                                                        className="hidden"
                                                    />
                                                </label>
                                                <button
                                                    type="submit"
                                                    className="px-5 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors cursor-pointer"
                                                >
                                                    Post Story
                                                </button>
                                            </div>
                                            {storySubmitMsg && (
                                                <p className="text-body-sm text-emerald-700 font-medium">{storySubmitMsg}</p>
                                            )}
                                        </form>
                                    )}

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                                        {clientAttachmentReviews.map((rev, idx) => (
                                            <article
                                                key={`${rev.name}-${idx}`}
                                                className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col justify-between gap-3 hover:border-light-primary/60 transition-colors"
                                            >
                                                <div className="flex flex-col gap-3">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <div className="flex items-center gap-0.5 text-light-secondary">
                                                            {[...Array(5)].map((_, sIdx) => (
                                                                <Star key={sIdx} className="w-3.5 h-3.5 fill-light-secondary text-light-secondary" aria-hidden="true" />
                                                            ))}
                                                        </div>
                                                        <span className="inline-flex items-center gap-1 font-label text-label-sm text-light-primary">
                                                            <BadgeCheck className="w-3.5 h-3.5" aria-hidden="true" /> {rev.repeatOrder || 'Verified Buyer'}
                                                        </span>
                                                    </div>

                                                    {rev.photo && (
                                                        <div className="w-full h-32 rounded-lg overflow-hidden border border-light-outline-variant bg-light-surface-container">
                                                            <img
                                                                src={rev.photo}
                                                                alt={`${rev.name} family story`}
                                                                loading="lazy"
                                                                className="w-full h-full object-cover"
                                                            />
                                                        </div>
                                                    )}

                                                    <p className="font-body text-body-md text-light-on-surface text-pretty">
                                                        {rev.quote}
                                                    </p>
                                                </div>

                                                <div className="flex flex-col gap-0.5 pt-2 border-t border-light-outline-variant">
                                                    <div className="flex items-center justify-between">
                                                        <span className="font-title text-title-md text-light-on-surface">
                                                            {rev.name}
                                                        </span>
                                                        <span className="font-body text-body-sm text-light-on-surface-variant">
                                                            {rev.city}
                                                        </span>
                                                    </div>
                                                    <span className="font-body text-body-sm text-light-primary">
                                                        Bought: {rev.product}
                                                    </span>
                                                </div>
                                            </article>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </section>
                    </ScrollReveal>
                    )}

                    {/* 11. HRIDVED CLINIC HERITAGE & TRUST NUMBERS (with ambient Three.js depth) */}
                    <ScrollReveal>
                        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
                            <div className="relative rounded-2xl overflow-hidden bg-light-surface-container-low border border-light-outline-variant p-6 sm:p-8 md:p-10">
                                <AyurvedaThreeScene
                                    variant="ambient"
                                    className="absolute inset-0 w-full h-full z-0 opacity-45"
                                />

                                <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                                    <div className="flex flex-col gap-1">
                                        <span className="font-label text-label-sm text-light-secondary uppercase tracking-wider">
                                            Prantij Clinic • Est. 2020
                                        </span>
                                        <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-light-on-surface">
                                            From Our Dispensary to Your Home
                                        </h2>
                                    </div>
                                    <p className="font-body text-body-md text-light-on-surface-variant max-w-md text-pretty">
                                        Every bottle is prepared in small batches at our Prantij clinic and checked by B.A.M.S. Vaidyas before dispatch.
                                    </p>
                                </div>

                                <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
                                    {clinicStats.map((stat, idx) => {
                                        const IconComp = idx === 0 ? Users : idx === 1 ? Stethoscope : PackageCheck;
                                        return (
                                            <div
                                                key={idx}
                                                className="rounded-xl bg-light-surface-container-lowest/95 border border-light-outline-variant p-5 sm:p-6 flex items-center gap-4 sm:gap-5"
                                            >
                                                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-light-secondary-container border border-stitch-gold/40 flex items-center justify-center shrink-0">
                                                    <IconComp className="w-6 h-6 text-light-secondary" aria-hidden="true" />
                                                </div>
                                                <div className="flex flex-col gap-0.5 min-w-0">
                                                    <span className="font-headline text-display-md-mobile sm:text-display-md text-light-primary tabular-nums leading-none">
                                                        {stat.count}
                                                    </span>
                                                    <span className="font-title text-title-md text-light-on-surface mt-1">
                                                        {stat.label}
                                                    </span>
                                                    <span className="font-body text-body-sm text-light-on-surface-variant">
                                                        {stat.sub}
                                                    </span>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                                <AyurvedicWave
                                    height={34}
                                    waves={HERO_INNER_WAVES}
                                    className="absolute bottom-0 left-0 right-0 z-0 opacity-85"
                                />
                            </div>
                        </section>
                    </ScrollReveal>

                    {/* Wave transition into Reels showcase */}
                    <AyurvedicWave height={52} waves={REEL_TO_CREAM_WAVES} />

                    {/* 12. REAL RESULTS, REAL REELS (Pure Seamless Loop — Zero Play/Pause Clutter) */}
                    <section ref={reelSectionRef} id="reels" className="border-b border-light-outline-variant bg-light-surface-container-low pt-8 pb-12 sm:pb-14 mb-12 sm:mb-14 overflow-hidden scroll-mt-24">
                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6 sm:mb-8 flex flex-wrap items-end justify-between gap-4">
                            <div className="flex flex-col gap-1">
                                <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-secondary uppercase tracking-wider">
                                    <Film className="w-3.5 h-3.5" aria-hidden="true" /> Real Stories in Motion
                                </span>
                                <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-light-on-surface">
                                    Real Results, Real Reels
                                </h2>
                                <p className="font-body text-body-md text-light-on-surface-variant">
                                    Continuous family stories from across India.
                                </p>
                            </div>

                            <Link
                                to="/shop"
                                className="font-label text-label-lg text-light-primary hover:underline inline-flex items-center gap-1"
                            >
                                <span>Shop Bestsellers</span>
                                <ArrowRight className="w-4 h-4" aria-hidden="true" />
                            </Link>
                        </div>

                        <div className="relative w-full overflow-x-clip py-6 sm:py-8">
                            <div className="reel-slider-track gap-6 sm:gap-8 px-4 items-center">
                                {[0, 1].map((dupIdx) =>
                                    reelReviews.map((reel, idx) => {
                                        const isEven = idx % 2 === 0;
                                        const animDelay = `${-(idx * 2.5)}s`;
                                        return (
                                            <button
                                                key={`${dupIdx}-${idx}`}
                                                type="button"
                                                aria-hidden={dupIdx === 1}
                                                tabIndex={dupIdx === 1 ? -1 : 0}
                                                onClick={() => handleOpenReel(reel.link, idx)}
                                                className={`reel-pop-card group relative w-56 sm:w-64 md:w-72 aspect-[9/16] rounded-xl overflow-hidden bg-light-primary ring-2 ring-light-surface-container-lowest shrink-0 cursor-pointer text-left ${
                                                    isEven ? '-translate-y-2' : 'translate-y-2'
                                                }`}
                                            >
                                                {isDirectVideoUrl(reel.link) ? (
                                                    <video
                                                        data-reel-preview
                                                        ref={(node) => {
                                                            if (!node) return;
                                                            node.muted = true;
                                                            node.defaultMuted = true;
                                                            node.playsInline = true;
                                                        }}
                                                        src={getImageUrl(reel.link)}
                                                        poster={reel.image}
                                                        muted
                                                        loop
                                                        playsInline
                                                        autoPlay
                                                        preload="metadata"
                                                        className="w-full h-full object-cover"
                                                    />
                                                ) : (
                                                    <img
                                                        src={reel.image}
                                                        alt={dupIdx === 1 ? '' : reel.title}
                                                        loading="lazy"
                                                        className="reel-motion w-full h-full object-cover"
                                                        style={idx > 0 ? { animationDelay: animDelay } : undefined}
                                                    />
                                                )}

                                                <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/70 via-black/25 to-transparent pointer-events-none" />

                                                <div className="absolute bottom-3 left-3.5 right-3.5 flex flex-col gap-0.5 text-white">
                                                    {reel.tag && (
                                                        <span className="font-label text-[10px] uppercase tracking-wider text-stitch-gold">
                                                            {reel.tag}
                                                        </span>
                                                    )}
                                                    <span className="font-title text-sm leading-snug line-clamp-2 drop-shadow">
                                                        {reel.title}
                                                    </span>
                                                </div>
                                            </button>
                                        );
                                    })
                                )}
                            </div>
                        </div>
                    </section>

                    {/* 13. VERIFY YOUR BOTTLE'S LAB-TEST BATCH + ALSO TRUSTED ON */}
                    <ScrollReveal>
                        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
                            <div className="rounded-2xl bg-light-surface-container-low border border-light-outline-variant p-6 sm:p-7 flex flex-col gap-3">
                                <span className="font-label text-label-sm text-light-secondary uppercase tracking-wider">
                                    Hridved Transparency • Zero Heavy Metals
                                </span>
                                <h2 className="font-headline text-headline-md text-light-on-surface">
                                    Lab-tested batches from Prantij Clinic
                                </h2>
                                <p className="font-body text-body-sm text-light-on-surface-variant">
                                    Every dispensary batch is checked for purity before dispatch. The batch code is printed on your box.
                                </p>
                                <div className="flex items-center gap-2 text-light-primary font-body text-body-sm">
                                    <BadgeCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                                    <span>
                                        Ayush GMP Approved • Heavy Metals: Not Detected • Packed at Prantij Clinic
                                    </span>
                                </div>
                            </div>
                        </section>
                    </ScrollReveal>

                    {/* 14. AYURVEDA & PARENTING GUIDES */}
                    <ScrollReveal>
                        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
                            <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
                                <div className="flex flex-col gap-1">
                                    <span className="font-label text-label-sm text-light-secondary uppercase tracking-wider">
                                        Written by {consultation.title}
                                    </span>
                                    <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-light-on-surface">
                                        Ayurveda &amp; Parenting Guides
                                    </h2>
                                </div>
                                <a
                                    href="#consultation"
                                    className="font-label text-label-lg text-light-primary hover:underline inline-flex items-center gap-1"
                                >
                                    <span>Ask a Vaidya</span>
                                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                                </a>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
                                {parentingGuides.map((guide) => (
                                    <article
                                        key={guide.title}
                                        className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden flex flex-col justify-between"
                                    >
                                        <div>
                                            <div className="relative aspect-[16/10] w-full overflow-hidden bg-light-surface-container">
                                                <img
                                                    src={guide.image}
                                                    alt={guide.alt}
                                                    loading="lazy"
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                            <div className="relative z-10 bg-light-surface-container-lowest p-5 flex flex-col gap-2">
                                                <span className="font-label text-label-sm text-light-secondary">
                                                    {guide.meta}
                                                </span>
                                                <h3 className="font-headline text-xl sm:text-headline-md text-light-on-surface">
                                                    {guide.title}
                                                </h3>
                                                <p className="font-body text-body-sm text-light-on-surface-variant">
                                                    {guide.summary}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="px-5 pb-5 pt-1">
                                            <Link
                                                to={guide.to}
                                                className="inline-flex items-center gap-1 font-label text-label-md text-light-primary hover:underline"
                                            >
                                                View Formulation <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                                            </Link>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        </section>
                    </ScrollReveal>

                    {/* 15. FAQ ACCORDION */}
                    <ScrollReveal>
                        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
                            <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-light-on-surface text-center mb-8">
                                {text('homeFaqTitle')}
                            </h2>
                            <div className="flex flex-col gap-3">
                                {displayFaqs.map((faq, idx) => {
                                    const isOpen = openFaqIndex === idx;
                                    return (
                                        <div
                                            key={idx}
                                            className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden"
                                        >
                                            <button
                                                type="button"
                                                aria-expanded={isOpen}
                                                onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                                                className="w-full p-5 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-light-surface-container-low/50 transition-colors"
                                            >
                                                <span className="font-title text-title-md text-light-on-surface">
                                                    {faq.question}
                                                </span>
                                                <ChevronDown
                                                    className={`w-5 h-5 text-light-on-surface-variant shrink-0 transition-transform duration-200 ${
                                                        isOpen ? 'rotate-180 text-light-primary' : ''
                                                    }`}
                                                    aria-hidden="true"
                                                />
                                            </button>
                                            {isOpen && (
                                                <p className="font-body text-body-md text-light-on-surface-variant px-5 pb-5 pt-1 text-pretty">
                                                    {faq.answer}
                                                </p>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </section>
                    </ScrollReveal>

                    {/* Scroll-to-Top Floating Button */}
                    {showBackToTop && (
                        <button
                            type="button"
                            onClick={() => scrollToTarget(0)}
                            aria-label="Scroll back to top"
                            className="fixed bottom-20 left-4 sm:bottom-6 sm:left-6 z-40 w-11 h-11 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-primary shadow-md hover:bg-light-primary hover:text-light-on-primary transition-colors flex items-center justify-center cursor-pointer"
                        >
                            <ArrowUp className="w-5 h-5" />
                        </button>
                    )}

                    {/* Dynamic Video & Instagram Reel Player Modal */}
                    {activeVideoUrl && (
                        <div
                            className="fixed inset-0 z-[9999] bg-black/90 flex items-center justify-center p-3 sm:p-6 backdrop-blur-md transition-opacity duration-300 ease-out"
                            onClick={(e) => {
                                if (e.target === e.currentTarget) setActiveVideoUrl(null);
                            }}
                        >
                            {isInstagramUrl(activeVideoUrl) ? (
                                <div className="relative w-full max-w-[420px] h-[85vh] max-h-[760px] bg-[#0c0c0c] rounded-[2.5rem] shadow-2xl border border-gray-800 flex flex-col overflow-hidden">
                                    <div className="flex items-center justify-between px-5 py-3.5 bg-black/95 border-b border-gray-800/80 z-20">
                                        <div className="flex items-center gap-2">
                                            <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] flex items-center justify-center text-white shadow-sm">
                                                <Instagram size={15} />
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold text-white tracking-wide">Instagram Reel</p>
                                                <p className="text-[10px] text-gray-400 truncate max-w-[170px]">
                                                    {reelReviews[activeReelIndex]?.title || 'Hridved Wellness'}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <a
                                                href={activeVideoUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-gray-400 hover:text-white p-1.5 rounded-full hover:bg-white/10 transition-colors"
                                                title="Open on Instagram"
                                            >
                                                <ExternalLink size={16} />
                                            </a>
                                            <button
                                                type="button"
                                                onClick={() => setActiveVideoUrl(null)}
                                                className="text-gray-400 hover:text-white p-1.5 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
                                            >
                                                <X size={18} />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="relative flex-1 w-full bg-black flex items-center justify-center overflow-hidden">
                                        <iframe
                                            src={`${getInstagramEmbedUrl(activeVideoUrl)}${getInstagramEmbedUrl(activeVideoUrl).includes('?') ? '&' : '?'}autoplay=1`}
                                            className="w-full h-full border-none"
                                            title="Instagram Reel Player"
                                            allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                                            allowFullScreen
                                            scrolling="no"
                                        />
                                    </div>
                                    <div className="px-5 py-3 bg-black/95 border-t border-gray-800/80 flex items-center justify-between text-white text-xs">
                                        <button
                                            type="button"
                                            onClick={handlePrevReel}
                                            className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-all font-semibold cursor-pointer"
                                        >
                                            <ChevronLeft size={14} /> Prev
                                        </button>
                                        <span className="text-[11px] text-gray-400 font-medium">
                                            {activeReelIndex + 1} of {reelReviews.length}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={handleNextReel}
                                            className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-all font-semibold cursor-pointer"
                                        >
                                            Next <ChevronRight size={14} />
                                        </button>
                                    </div>
                                </div>
                            ) : !isYouTubeUrl(activeVideoUrl) ? (
                                <div className="relative w-full max-w-[420px] h-[85vh] max-h-[760px] bg-[#0c0c0c] rounded-[2.5rem] shadow-2xl border border-gray-800 flex flex-col overflow-hidden">
                                    <div className="flex items-center justify-between px-5 py-3.5 bg-black/95 border-b border-gray-800/80 z-20">
                                        <div className="flex items-center gap-2">
                                            <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] flex items-center justify-center text-white shadow-sm">
                                                <Instagram size={15} />
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold text-white tracking-wide">@hridvedayurveda</p>
                                                <p className="text-[10px] text-gray-400 truncate max-w-[170px]">
                                                    {reelReviews[activeReelIndex]?.title || 'Hridved Reel'}
                                                </p>
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setActiveVideoUrl(null)}
                                            className="text-gray-400 hover:text-white p-1.5 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
                                        >
                                            <X size={18} />
                                        </button>
                                    </div>
                                    <div className="relative flex-1 w-full bg-black flex items-center justify-center overflow-hidden">
                                        <video
                                            src={getImageUrl(activeVideoUrl)}
                                            className="w-full h-full object-cover"
                                            controls
                                            autoPlay
                                            muted
                                            loop
                                            playsInline
                                        />
                                    </div>
                                    <div className="px-5 py-3 bg-black/95 border-t border-gray-800/80 flex items-center justify-between text-white text-xs">
                                        <button
                                            type="button"
                                            onClick={handlePrevReel}
                                            className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-all font-semibold cursor-pointer"
                                        >
                                            <ChevronLeft size={14} /> Prev
                                        </button>
                                        <span className="text-[11px] text-gray-400 font-medium">
                                            {activeReelIndex + 1} of {reelReviews.length}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={handleNextReel}
                                            className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-all font-semibold cursor-pointer"
                                        >
                                            Next <ChevronRight size={14} />
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="relative w-full max-w-4xl bg-black rounded-3xl overflow-hidden shadow-2xl border border-gray-800">
                                    <button
                                        type="button"
                                        onClick={() => setActiveVideoUrl(null)}
                                        className="absolute top-4 right-4 z-[10000] w-10 h-10 bg-white/10 hover:bg-white/20 text-white rounded-full flex items-center justify-center transition-all active:scale-95 border-none shadow-lg cursor-pointer"
                                    >
                                        <X size={20} />
                                    </button>
                                    <div className="aspect-video w-full flex items-center justify-center bg-black">
                                        <iframe
                                            className="w-full h-full border-none"
                                            src={getYouTubeEmbedUrl(activeVideoUrl)}
                                            title="Video Player"
                                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                            allowFullScreen
                                        />
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </AnimatedPage>
        </>
    );
};

export default HomePage;
