import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingCart, Zap, Sparkles, ShieldCheck, Check, Copy, Tag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { trackWebsiteEvent } from '../utils/websiteAnalytics';
import { trackLeadEvent } from '../utils/tracking';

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
    countInStock: 100,
    gst: 0,
    weight: 0.2,
};

const PROMO_CODE = 'WELCOME20';
const DISCOUNTED_PRICE = 719; // 899 - 20% = ~719

const SuvarnaprashanOfferModal = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [copied, setCopied] = useState(false);
    const [isAdding, setIsAdding] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();
    const { addToCart, openCartDrawer, applyCouponCode } = useCart();
    const { addToast } = useToast() || {};

    useEffect(() => {
        // Exclude admin and checkout routes
        if (
            location.pathname.startsWith('/admin') ||
            location.pathname.startsWith('/checkout')
        ) {
            return;
        }

        // Check if already dismissed in this browser session
        const hasSeen = sessionStorage.getItem('hridved_suvarna_popup_seen');
        if (!hasSeen) {
            const timer = setTimeout(() => {
                setIsOpen(true);
                trackWebsiteEvent('offer_modal_view', {
                    offer: 'WELCOME20',
                    product: SUVARNA_PRODUCT.name,
                });
            }, 1800);

            return () => clearTimeout(timer);
        }
    }, [location.pathname]);

    const handleClose = () => {
        setIsOpen(false);
        sessionStorage.setItem('hridved_suvarna_popup_seen', 'true');
    };

    const handleCopyCode = () => {
        navigator.clipboard.writeText(PROMO_CODE);
        setCopied(true);
        if (addToast) addToast(`Coupon ${PROMO_CODE} copied to clipboard!`, 'success');
        setTimeout(() => setCopied(false), 2000);
    };

    const handleAddToCart = async () => {
        setIsAdding(true);
        addToCart(SUVARNA_PRODUCT, 1);
        trackLeadEvent({ actionType: 'add_to_cart', product: SUVARNA_PRODUCT });
        
        if (applyCouponCode) {
            applyCouponCode(PROMO_CODE).catch(() => {});
        }

        if (addToast) addToast('Suvarnaprashan Drops added with 20% OFF coupon!', 'success');
        handleClose();

        setTimeout(() => {
            if (openCartDrawer) openCartDrawer();
            setIsAdding(false);
        }, 200);
    };

    const handleBuyNow = async () => {
        setIsAdding(true);
        addToCart(SUVARNA_PRODUCT, 1);
        trackLeadEvent({ actionType: 'buy_now', product: SUVARNA_PRODUCT });

        if (applyCouponCode) {
            applyCouponCode(PROMO_CODE).catch(() => {});
        }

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
                        <div className="bg-gradient-to-r from-primary via-[#0c4028] to-primary text-white p-3.5 sm:p-4 text-center relative overflow-hidden">
                            <div className="absolute -right-6 -top-6 w-24 h-24 bg-secondary/20 rounded-full blur-xl pointer-events-none" />
                            <div className="flex items-center justify-center gap-2">
                                <Sparkles size={16} className="text-secondary animate-pulse" />
                                <span className="text-[11px] sm:text-xs font-black uppercase tracking-[0.2em] text-secondary">
                                    Special Welcome Offer
                                </span>
                                <Sparkles size={16} className="text-secondary animate-pulse" />
                            </div>
                            <h2 
                                id="offer-modal-title"
                                className="text-base sm:text-xl font-display font-black text-white mt-0.5"
                            >
                                Get Flat 20% OFF on Suvarnaprashan Drops!
                            </h2>

                            {/* Close Button */}
                            <button
                                onClick={handleClose}
                                aria-label="Close offer popup"
                                className="absolute right-3 top-3 p-1.5 rounded-full bg-white/10 hover:bg-white/25 text-white/90 hover:text-white transition-colors cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="p-4 sm:p-6 bg-[#FDFBF7]">
                            <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 mb-5">
                                {/* Product Image Card */}
                                <div className="relative w-36 sm:w-44 shrink-0 aspect-square rounded-2xl bg-white p-2 border border-amber-200/60 shadow-sm flex items-center justify-center">
                                    <img
                                        src={SUVARNA_PRODUCT.image}
                                        alt={SUVARNA_PRODUCT.name}
                                        className="w-full h-full object-contain hover:scale-105 transition-transform duration-300"
                                    />
                                    {/* 20% OFF Badge */}
                                    <div className="absolute -top-2.5 -left-2 bg-gradient-to-r from-secondary to-[#c59e2b] text-primary text-[10px] font-black px-2.5 py-0.5 rounded-full shadow-md uppercase tracking-wider">
                                        20% OFF
                                    </div>
                                    {/* 24K Gold Badge */}
                                    <div className="absolute -bottom-2 right-2 bg-emerald-800 text-white text-[9px] font-bold px-2 py-0.5 rounded-full shadow-xs flex items-center gap-1">
                                        <ShieldCheck size={11} className="text-secondary" />
                                        <span>24K Gold</span>
                                    </div>
                                </div>

                                {/* Product Info & Pricing */}
                                <div className="text-center sm:text-left flex-1">
                                    <div className="inline-block bg-emerald-50 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-md border border-emerald-200 mb-1">
                                        👶 For Kids (0 - 16 Years)
                                    </div>
                                    <h3 className="text-sm sm:text-base font-bold text-gray-900 leading-snug">
                                        Hridved 24K Gold Suvarnaprashan Drops (15ml)
                                    </h3>
                                    <p className="text-[11px] sm:text-xs text-gray-500 mt-1 leading-relaxed">
                                        Classical Ayurvedic memory, immunity, and growth drops prepared with certified Swarna Bhasma.
                                    </p>

                                    {/* Price Breakdown */}
                                    <div className="mt-3 flex items-baseline justify-center sm:justify-start gap-2">
                                        <span className="text-2xl sm:text-3xl font-black text-primary font-sans">
                                            ₹{DISCOUNTED_PRICE}
                                        </span>
                                        <span className="text-xs sm:text-sm text-gray-400 line-through">
                                            ₹{SUVARNA_PRODUCT.price}
                                        </span>
                                        <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black px-2 py-0.5 rounded-md">
                                            Save ₹{SUVARNA_PRODUCT.price - DISCOUNTED_PRICE}
                                        </span>
                                    </div>
                                    <p className="text-[10px] text-gray-400 mt-0.5">
                                        Inclusive of all taxes • Free express shipping
                                    </p>
                                </div>
                            </div>

                            {/* Promo Code Box */}
                            <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-3 mb-5 flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-xl bg-secondary/30 text-primary flex items-center justify-center shrink-0">
                                        <Tag size={16} />
                                    </div>
                                    <div>
                                        <span className="text-[10px] uppercase font-bold text-gray-500 block">
                                            First Order Coupon Code:
                                        </span>
                                        <span className="font-mono font-black text-primary text-sm sm:text-base tracking-wider">
                                            {PROMO_CODE}
                                        </span>
                                    </div>
                                </div>
                                <button
                                    onClick={handleCopyCode}
                                    type="button"
                                    className="px-3 py-1.5 rounded-xl bg-white border border-secondary text-primary font-bold text-xs hover:bg-secondary/15 transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
                                >
                                    {copied ? <Check size={13} className="text-emerald-700" /> : <Copy size={13} />}
                                    <span>{copied ? 'Copied!' : 'Copy'}</span>
                                </button>
                            </div>

                            {/* Action Buttons: Buy Now & Add to Cart */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                <button
                                    onClick={handleBuyNow}
                                    disabled={isAdding}
                                    className="w-full py-3.5 px-4 bg-gradient-to-r from-secondary to-[#c59e2b] text-primary font-black text-xs uppercase tracking-wider rounded-2xl hover:brightness-105 transition-all shadow-md active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
                                >
                                    <Zap size={15} className="fill-current shrink-0" />
                                    <span>Buy Now @ ₹{DISCOUNTED_PRICE}</span>
                                </button>

                                <button
                                    onClick={handleAddToCart}
                                    disabled={isAdding}
                                    className="w-full py-3.5 px-4 bg-primary text-white font-black text-xs uppercase tracking-wider rounded-2xl hover:bg-primary/95 transition-all shadow-md active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
                                >
                                    <ShoppingCart size={15} className="shrink-0" />
                                    <span>Add to Cart</span>
                                </button>
                            </div>

                            {/* Dismiss Link */}
                            <div className="text-center mt-3.5">
                                <button
                                    onClick={handleClose}
                                    className="text-xs text-gray-400 hover:text-gray-600 transition-colors cursor-pointer underline-offset-4 hover:underline"
                                >
                                    No thanks, continue browsing site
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
