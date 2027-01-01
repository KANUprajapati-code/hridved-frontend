import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingCart, Zap, Sparkles, ShieldCheck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { trackWebsiteEvent } from '../utils/websiteAnalytics';
import { trackLeadEvent } from '../utils/tracking';
import { useSiteContent } from '../context/SiteContentContext';
import { isCopyEnabled } from '../utils/siteCopy';
import { getImageUrl } from '../utils/api';

const SUVARNA_PRODUCT = {
    _id: '69999d3f601a51e1407f45cc',
    product: '69999d3f601a51e1407f45cc',
    name: 'HRIDVED SUVRNAPRASAN DROP 15ML',
    image: 'https://res.cloudinary.com/dzyyckpal/image/upload/v1795403666/hridved_uploads/HRIDVED_Suvarnaprashan_Drops_8K_fidelity_upscale-1795403666515.jpg',
    price: 899,
    mrp: 999,
    packSize: '15ml',
    sku: 'HRD-SUV-001',
    category: 'Child care',
    countInStock: 91,
    gst: 0,
    weight: 0.2,
};

const SuvarnaprashanOfferModal = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [isAdding, setIsAdding] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();
    const { addToCart, openCartDrawer, shippingConfig } = useCart();
    const { addToast } = useToast() || {};
    const { text } = useSiteContent();
    const popupProduct = {
        ...SUVARNA_PRODUCT,
        _id: text('popupProductId') || SUVARNA_PRODUCT._id,
        product: text('popupProductId') || SUVARNA_PRODUCT.product,
        name: text('popupProductName') || SUVARNA_PRODUCT.name,
        image: text('popupImage') || SUVARNA_PRODUCT.image,
        price: Number(text('popupPrice')) || SUVARNA_PRODUCT.price,
        mrp: Number(text('popupMrp')) || SUVARNA_PRODUCT.mrp,
    };

    useEffect(() => {
        // Exclude admin and checkout routes
        if (
            location.pathname.startsWith('/admin') ||
            location.pathname.startsWith('/checkout')
        ) {
            return;
        }

        // Check if already dismissed in this browser session
        if (!isCopyEnabled(text('popupEnabled'))) {
            return;
        }

        const hasSeen = sessionStorage.getItem('hridved_suvarna_popup_seen');
        if (!hasSeen) {
            const timer = setTimeout(() => {
                setIsOpen(true);
                trackWebsiteEvent('offer_modal_view', {
                    product: popupProduct.name,
                });
            }, Number(text('popupDelayMs')) || 1800);

            return () => clearTimeout(timer);
        }
    }, [location.pathname, popupProduct.name, text]);

    const handleClose = () => {
        setIsOpen(false);
        sessionStorage.setItem('hridved_suvarna_popup_seen', 'true');
    };

    const handleAddToCart = async () => {
        setIsAdding(true);
        addToCart(popupProduct, 1);
        trackLeadEvent({ actionType: 'add_to_cart', product: popupProduct });

        if (addToast) addToast('Suvarnaprashan Drops added to your bag!', 'success');
        handleClose();

        setTimeout(() => {
            if (openCartDrawer) openCartDrawer();
            setIsAdding(false);
        }, 200);
    };

    const handleBuyNow = async () => {
        setIsAdding(true);
        addToCart(popupProduct, 1);
        trackLeadEvent({ actionType: 'buy_now', product: popupProduct });

        handleClose();
        navigate('/checkout/address');
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div 
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="offer-modal-title"
                    className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-4 overflow-y-auto overscroll-contain"
                >
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={handleClose}
                        className="fixed inset-0 bg-black/65 backdrop-blur-xs transition-opacity"
                    />

                    {/* Modal Window */}
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.95, opacity: 0, y: 15 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                        className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden border border-amber-200/50 my-auto z-10 font-body"
                    >
                        {/* Header Banner */}
                        <div className="bg-gradient-to-r from-primary via-[#0c4028] to-primary text-white p-4 sm:p-5 text-center relative overflow-hidden">
                            <div className="absolute -right-6 -top-6 w-24 h-24 bg-secondary/20 rounded-full blur-xl pointer-events-none" />
                            <div className="flex items-center justify-center gap-2">
                                <Sparkles size={16} className="text-secondary animate-pulse" />
                                <span className="text-[11px] sm:text-xs font-black uppercase tracking-[0.2em] text-secondary">
                                    {text('popupBadge')}
                                </span>
                                <Sparkles size={16} className="text-secondary animate-pulse" />
                            </div>
                            <h2 
                                id="offer-modal-title"
                                className="text-base sm:text-xl font-display font-black text-white mt-1"
                            >
                                {text('popupTitle')}
                            </h2>

                            {/* Close Button */}
                            <button
                                onClick={handleClose}
                                aria-label="Close offer popup"
                                className="absolute right-3.5 top-3.5 p-1.5 rounded-full bg-white/10 hover:bg-white/25 text-white/90 hover:text-white transition-colors cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="p-4 sm:p-6 bg-[#FDFBF7]">
                            <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 mb-6">
                                {/* Product Image Card */}
                                <div className="relative w-40 sm:w-48 shrink-0 aspect-square rounded-2xl bg-white p-1 border border-amber-200/60 shadow-sm flex items-center justify-center">
                                    <img
                                        src={getImageUrl(popupProduct.image)}
                                        alt={popupProduct.name}
                                        className="w-full h-full object-contain hover:scale-105 transition-transform duration-300"
                                    />
                                    {/* 24K Gold Badge */}
                                    <div className="absolute -top-2.5 -left-2 bg-gradient-to-r from-secondary to-[#c59e2b] text-primary text-[10px] font-black px-2.5 py-0.5 rounded-full shadow-md uppercase tracking-wider flex items-center gap-1">
                                        <Sparkles size={11} /> {text('popupGoldBadge')}
                                    </div>
                                    {/* Ayush Certified Badge */}
                                    <div className="absolute -bottom-2 right-2 bg-emerald-800 text-white text-[9px] font-bold px-2 py-0.5 rounded-full shadow-xs flex items-center gap-1">
                                        <ShieldCheck size={11} className="text-secondary" />
                                        <span>{text('popupCertBadge')}</span>
                                    </div>
                                </div>

                                {/* Product Info & Pricing */}
                                <div className="text-center sm:text-left flex-1">
                                    <div className="inline-block bg-emerald-50 text-emerald-800 text-[10px] font-bold px-2.5 py-0.5 rounded-md border border-emerald-200 mb-1.5">
                                        {text('popupAgeLabel')}
                                    </div>
                                    <h3 className="text-sm sm:text-base font-bold text-gray-900 leading-snug">
                                        {text('popupProductName')}
                                    </h3>
                                    <p className="text-[11px] sm:text-xs text-gray-500 mt-1.5 leading-relaxed">
                                        {text('popupDescription')}
                                    </p>

                                    {/* Price Breakdown */}
                                    <div className="mt-3 flex items-baseline justify-center sm:justify-start gap-2.5">
                                        <span className="text-2xl sm:text-3xl font-black text-primary font-sans">
                                            ₹{popupProduct.price}
                                        </span>
                                        <span className="text-xs sm:text-sm text-gray-400 line-through">
                                            ₹{popupProduct.mrp}
                                        </span>
                                        <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black px-2.5 py-0.5 rounded-md">
                                            Save ₹{popupProduct.mrp - popupProduct.price}
                                        </span>
                                    </div>
                                    <p className="text-[10px] text-gray-500 font-medium mt-1">
                                        {shippingConfig?.isFreeShipping || Number(shippingConfig?.shippingFee) === 0 || popupProduct.price >= (Number(shippingConfig?.freeShippingThreshold) || 999)
                                            ? 'FREE Delivery (3–5 Days)'
                                            : `Delivery ₹${Number(shippingConfig?.shippingFee) || 50} (FREE ₹${Number(shippingConfig?.freeShippingThreshold) || 999}+) · 3–5 Days`}{' '}
                                        • COD Available
                                    </p>
                                </div>
                            </div>

                            {/* Action Buttons: Buy Now & Add to Cart */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <button
                                    onClick={handleBuyNow}
                                    disabled={isAdding}
                                    className="w-full py-3.5 px-4 bg-gradient-to-r from-secondary to-[#c59e2b] text-primary font-black text-xs uppercase tracking-wider rounded-2xl hover:brightness-105 transition-all shadow-md active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
                                >
                                    <Zap size={15} className="fill-current shrink-0" />
                                    <span>{text('popupBuyText')} @ ₹{popupProduct.price}</span>
                                </button>

                                <button
                                    onClick={handleAddToCart}
                                    disabled={isAdding}
                                    className="w-full py-3.5 px-4 bg-primary text-white font-black text-xs uppercase tracking-wider rounded-2xl hover:bg-primary/95 transition-all shadow-md active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
                                >
                                    <ShoppingCart size={15} className="shrink-0" />
                                    <span>{text('popupCartText')}</span>
                                </button>
                            </div>

                            {/* Dismiss Link */}
                            <div className="text-center mt-3.5">
                                <button
                                    onClick={handleClose}
                                    className="text-xs text-gray-400 hover:text-gray-600 transition-colors cursor-pointer underline-offset-4 hover:underline"
                                >
                                    {text('popupDismissText')}
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default SuvarnaprashanOfferModal;
