import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCheckout } from '../context/CheckoutContext';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import CheckoutStepIndicator from '../components/CheckoutStepIndicator';
import PaymentButton from '../components/PaymentButton';
import api, { getImageUrl } from '../utils/api';
import { getCatalogProductImage } from '../utils/productImages';
import AnimatedPage from '../components/AnimatedPage';
import AnimatedButton from '../components/AnimatedButton';
import {
    CreditCard,
    Lock,
    ChevronLeft,
    ArrowRight,
    MapPin,
    Package,
    ShieldCheck,
    Truck,
    RotateCcw,
    Sparkles,
    Banknote,
    CheckCircle2,
} from 'lucide-react';
import { trackWebsiteEvent, getUtmParams } from '../utils/websiteAnalytics';
import { prefetchCheckoutAssets } from '../utils/checkoutPrefetch';

export default function CheckoutPaymentPage() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { cart, clearCart, calculateCodFee, calculateShipping } = useCart();
    const { checkoutData, updateStep, setErrorMessage, clearError, setOrderId, error } = useCheckout();

    const [creatingOrder, setCreatingOrder] = useState(false);
    const [orderError, setOrderError] = useState('');
    // Default directly to Instant Online Payment (UPI/Cards/Netbanking) for fastest conversion like Amazon/Flipkart
    const [paymentMethod, setPaymentMethod] = useState('razorpay');
    const [activePaymentOrderId, setActivePaymentOrderId] = useState(null);
    const [termsAccepted, setTermsAccepted] = useState(true);

    const hasAddress = !!checkoutData.address;
    const hasCartItems = (cart?.cartItems?.length || 0) > 0;

    // Route guard & prefetch
    useEffect(() => {
        if (!hasAddress) {
            navigate('/checkout/address');
            return;
        }
        if (!hasCartItems) {
            navigate('/cart');
            return;
        }
        updateStep(2);
        prefetchCheckoutAssets();
    }, [hasAddress, hasCartItems, navigate, updateStep]);

    // Clear any stale completed orderId from previous checkouts
    useEffect(() => {
        if (checkoutData.orderId && !activePaymentOrderId) {
            setOrderId(null, null);
        }
    }, []);

    // Fallback Polling for active Razorpay session
    useEffect(() => {
        if (!activePaymentOrderId || paymentMethod !== 'razorpay') return;

        const startTime = Date.now();
        const maxDuration = 120000;

        const pollInterval = setInterval(async () => {
            if (Date.now() - startTime > maxDuration) {
                clearInterval(pollInterval);
                return;
            }
            try {
                const { data: res } = await api.get(`/checkout/order/${activePaymentOrderId}?t=${Date.now()}`);
                if (res.success && res.data?.isPaid) {
                    clearInterval(pollInterval);
                    if (clearCart) clearCart();
                    window.location.href = `/checkout/success?id=${activePaymentOrderId}`;
                }
            } catch {
                // Ignore transient network errors
            }
        }, 3500);

        return () => clearInterval(pollInterval);
    }, [activePaymentOrderId, paymentMethod, clearCart]);

    useEffect(() => {
        if (paymentMethod) {
            trackWebsiteEvent('add_payment_info', {
                paymentMethod: paymentMethod === 'razorpay' ? 'Razorpay' : 'COD',
            });
        }
    }, [paymentMethod]);

    const configuredCodFee = calculateCodFee ? calculateCodFee('COD') : 0;

    const calculateTotals = () => {
        const cartItems = cart?.cartItems || [];
        const itemsPrice = cartItems.reduce((total, item) => total + (Number(item.price) || 0) * (Number(item.qty) || 1), 0);
        const mrpTotal = cartItems.reduce((total, item) => total + (Number(item.mrp || item.price) || 0) * (Number(item.qty) || 1), 0);
        const mrpSavings = Math.max(0, mrpTotal - itemsPrice);
        const discountPrice = Number(checkoutData.discount || 0);
        const postDiscount = Math.max(0, itemsPrice - discountPrice);
        const shippingPrice =
            checkoutData.shippingCost !== undefined && checkoutData.shippingMethod
                ? Number(checkoutData.shippingCost)
                : (calculateShipping ? calculateShipping(postDiscount) : 0);
        const codPrice = paymentMethod === 'COD' ? configuredCodFee : 0;
        const totalPrice = Math.max(0, postDiscount + shippingPrice + codPrice);

        return { itemsPrice, mrpSavings, taxPrice: 0, shippingPrice, codPrice, totalPrice, discountPrice };
    };

    const createOrderBackend = async () => {
        if (paymentMethod !== 'razorpay') {
            const err = 'Please select Online Payment option to proceed with payment';
            setOrderError(err);
            throw new Error(err);
        }

        try {
            setCreatingOrder(true);
            setOrderError('');
            clearError();

            const { itemsPrice, taxPrice, shippingPrice, totalPrice, discountPrice } = calculateTotals();
            const cartItems = cart?.cartItems || [];
            const onlineIdempotencyKey = `idem_rzp_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

            const { data: res } = await api.post('/checkout/create-order', {
                addressId: checkoutData.address?._id,
                shippingAddress: checkoutData.address,
                deliveryOption: checkoutData.shippingMethod || 'Standard',
                orderItems: cartItems.map((item) => ({
                    name: item.name,
                    qty: item.qty,
                    image: item.image,
                    price: item.price,
                    weight: item.weight || 0.5,
                    product: item.product || item._id,
                })),
                itemsPrice,
                taxPrice,
                shippingPrice,
                codPrice: 0,
                discountAmount: discountPrice,
                totalPrice,
                paymentMethod: 'razorpay',
                shippingProvider: checkoutData.shippingProvider || 'Wayuvega',
                email: user?.email || checkoutData.address?.email || '',
                idempotencyKey: onlineIdempotencyKey,
                termsAccepted: true,
                marketingAttribution: getUtmParams(),
                appliedCoupon: checkoutData.coupon
                    ? {
                          code: checkoutData.coupon.code,
                          discount: discountPrice,
                          type: checkoutData.coupon.type,
                      }
                    : undefined,
            });

            if (res.success) {
                setActivePaymentOrderId(res.data._id);
                setOrderId(res.data._id, res.data);
                trackWebsiteEvent('order_created', { orderId: res.data._id });
                return res.data;
            }
            throw new Error(res.message || 'Failed to create order');
        } catch (err) {
            console.error('Error creating order:', err);
            const msg = err.response?.data?.message || err.message || 'Failed to create order';
            setErrorMessage(msg);
            setOrderError(msg);
            throw err;
        } finally {
            setCreatingOrder(false);
        }
    };

    const handleCODOrder = async () => {
        if (paymentMethod !== 'COD') {
            setOrderError('Please select Cash on Delivery option to proceed');
            return;
        }

        try {
            setCreatingOrder(true);
            setOrderError('');
            clearError();

            const { itemsPrice, taxPrice, shippingPrice, totalPrice, discountPrice, codPrice } = calculateTotals();
            const cartItems = cart?.cartItems || [];
            const codIdempotencyKey = `idem_cod_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

            const { data: res } = await api.post('/checkout/create-order', {
                addressId: checkoutData.address?._id,
                shippingAddress: checkoutData.address,
                deliveryOption: checkoutData.shippingMethod || 'Standard',
                orderItems: cartItems.map((item) => ({
                    name: item.name,
                    qty: item.qty,
                    image: item.image,
                    price: item.price,
                    weight: item.weight || 0.5,
                    product: item.product || item._id,
                })),
                itemsPrice,
                taxPrice,
                shippingPrice,
                discountAmount: discountPrice,
                codPrice,
                totalPrice,
                paymentMethod: 'COD',
                shippingProvider: checkoutData.shippingProvider || 'Wayuvega',
                email: user?.email || checkoutData.address?.email || '',
                idempotencyKey: codIdempotencyKey,
                termsAccepted: true,
                marketingAttribution: getUtmParams(),
                appliedCoupon: checkoutData.coupon
                    ? {
                          code: checkoutData.coupon.code,
                          discount: discountPrice,
                          type: checkoutData.coupon.type,
                      }
                    : undefined,
            });

            if (res.success) {
                setOrderId(res.data._id, res.data);
                trackWebsiteEvent('order_created', { orderId: res.data._id });
                trackWebsiteEvent('purchase', {
                    orderId: res.data._id,
                    totalPrice: res.data.totalPrice || totalPrice,
                    items: cartItems.map((item) => ({
                        product: item.product || item._id,
                        name: item.name,
                        price: item.price,
                        qty: item.qty,
                    })),
                });
                if (clearCart) clearCart();
                navigate(`/checkout/success?id=${res.data._id}`);
                return res.data;
            }
            throw new Error(res.message || 'Failed to create order');
        } catch (err) {
            console.error('Error creating COD order:', err);
            const msg =
                err.response?.data?.message ||
                err.message ||
                'Failed to confirm COD order. Please verify your address and try again.';
            setErrorMessage(msg);
            setOrderError(msg);
        } finally {
            setCreatingOrder(false);
        }
    };

    const { itemsPrice, mrpSavings, shippingPrice, codPrice, totalPrice } = calculateTotals();

    return (
        <AnimatedPage>
            <div className="bg-[#FDFBF7] min-h-screen py-5 sm:py-8 pb-24 lg:pb-12 font-body">
                <div className="container mx-auto px-4 max-w-6xl">
                    <CheckoutStepIndicator activeStep={2} />

                    <div data-vue-reveal className="bg-white rounded-[1.25rem] shadow-sm border border-[#E6E1D5] p-5 sm:p-8">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6 pb-4 border-b border-stone-100">
                            <div>
                                <h1 className="text-2xl sm:text-4xl font-display text-[#111827]">
                                    Payment Method
                                </h1>
                                <p className="text-xs text-stone-500 mt-0.5">
                                    Protected by 256-bit encryption • 100% Genuine AYUSH Certified Formulations
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => navigate('/checkout/address')}
                                className="inline-flex items-center gap-1 text-xs font-bold text-[#053807] hover:underline cursor-pointer self-start sm:self-center"
                            >
                                <ChevronLeft size={15} /> Change Address
                            </button>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
                            {/* Order Summary & Delivery Address (Second on Mobile so Pay CTA is first, Left column on Desktop) */}
                            <div className="order-2 lg:order-1 lg:col-span-5 space-y-5">
                                {/* Delivery Destination + ETA */}
                                <div className="bg-stone-50 rounded-2xl p-4 sm:p-5 border border-stone-200/70 text-xs text-stone-600">
                                    <div className="flex items-center justify-between mb-2">
                                        <h3 className="font-bold text-stone-900 uppercase tracking-wider flex items-center gap-1.5">
                                            <MapPin size={15} className="text-emerald-800" /> Delivering To
                                        </h3>
                                        <button
                                            type="button"
                                            onClick={() => navigate('/checkout/address')}
                                            className="text-[11px] font-bold text-[#053807] hover:underline cursor-pointer"
                                        >
                                            Edit
                                        </button>
                                    </div>
                                    <div className="font-bold text-stone-900 text-sm mb-0.5">{checkoutData.address?.fullName}</div>
                                    <p>
                                        {checkoutData.address?.houseNumber}
                                        {checkoutData.address?.landmark && `, ${checkoutData.address.landmark}`}
                                    </p>
                                    <p className="font-medium text-stone-800">
                                        {checkoutData.address?.city}, {checkoutData.address?.state} - {checkoutData.address?.pincode}
                                    </p>
                                    <p className="mt-1 font-semibold text-emerald-900">
                                        Mobile: +91 {checkoutData.address?.mobileNumber}
                                    </p>

                                    <div className="mt-3 pt-2.5 border-t border-stone-200/80 flex items-center gap-2 text-[11px] font-semibold text-emerald-800">
                                        <Truck size={14} className="shrink-0" />
                                        <span>Arriving in 3–5 Business Days • Tracked Express Shipping</span>
                                    </div>
                                </div>

                                {/* Order Summary with Product Images */}
                                <div className="bg-stone-50 rounded-2xl p-4 sm:p-5 border border-stone-200/70">
                                    <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider mb-3.5 flex items-center gap-2">
                                        <Package size={15} className="text-emerald-800" /> Order Summary ({cart?.cartItems?.length || 0})
                                    </h3>

                                    <div className="space-y-3 mb-4 max-h-56 overflow-y-auto pr-1">
                                        {cart?.cartItems &&
                                            cart.cartItems.map((item) => (
                                                <div
                                                    key={item.product || item._id}
                                                    className="flex items-center gap-3 pb-2.5 border-b border-stone-200/60 last:border-0 last:pb-0 text-xs"
                                                >
                                                    <img
                                                        src={getImageUrl(getCatalogProductImage(item) || item.image)}
                                                        alt={item.name}
                                                        className="w-12 h-12 rounded-xl object-contain bg-white border border-stone-200/80 p-1 shrink-0"
                                                    />
                                                    <div className="flex-1 min-w-0">
                                                        <div className="font-bold text-stone-900 truncate">{item.name}</div>
                                                        <div className="text-[11px] text-stone-500 mt-0.5">Qty: {item.qty}</div>
                                                    </div>
                                                    <div className="font-bold text-stone-900 shrink-0">
                                                        ₹{((Number(item.price) || 0) * (Number(item.qty) || 1)).toLocaleString()}
                                                    </div>
                                                </div>
                                            ))}
                                    </div>

                                    <div className="space-y-2 text-xs pt-3 border-t border-stone-200">
                                        <div className="flex justify-between text-stone-600">
                                            <span>Subtotal</span>
                                            <span className="font-bold text-stone-900">₹{itemsPrice.toLocaleString()}</span>
                                        </div>
                                        {mrpSavings > 0 && (
                                            <div className="flex justify-between text-emerald-700 font-semibold">
                                                <span>MRP Discount</span>
                                                <span>-₹{mrpSavings.toLocaleString()}</span>
                                            </div>
                                        )}
                                        <div className="flex justify-between text-stone-600">
                                            <span>Express Shipping</span>
                                            <span className={`font-bold ${shippingPrice === 0 ? 'text-emerald-700' : 'text-stone-900'}`}>
                                                {shippingPrice === 0 ? 'FREE' : `₹${shippingPrice}`}
                                            </span>
                                        </div>
                                        {paymentMethod === 'COD' && codPrice > 0 && (
                                            <div className="flex justify-between text-amber-800 font-bold">
                                                <span>COD Handling Fee</span>
                                                <span>₹{codPrice}</span>
                                            </div>
                                        )}
                                        <div className="flex justify-between text-stone-600">
                                            <span>Taxes &amp; GST</span>
                                            <span className="font-bold text-emerald-800">Included in MRP</span>
                                        </div>
                                        {checkoutData.discount > 0 && (
                                            <div className="flex justify-between text-emerald-700 font-bold">
                                                <span>Coupon ({checkoutData.coupon?.code})</span>
                                                <span>-₹{checkoutData.discount.toLocaleString()}</span>
                                            </div>
                                        )}
                                        <div className="border-t border-stone-300 my-2 pt-2.5 flex justify-between items-baseline font-bold text-base text-stone-900">
                                            <span>Total Payable</span>
                                            <span className="text-2xl font-sans font-black text-[#053807]">
                                                ₹{totalPrice.toLocaleString()}
                                            </span>
                                        </div>

                                        {mrpSavings > 0 && (
                                            <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 text-[11px] font-bold text-emerald-800 flex items-center gap-1.5">
                                                <Sparkles size={13} className="text-amber-500 shrink-0" />
                                                <span>Saving ₹{(mrpSavings + (checkoutData.discount || 0)).toLocaleString()} on this order!</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Payment Methods (First above-the-fold on Mobile, Right column on Desktop) */}
                            <div className="order-1 lg:order-2 lg:col-span-7">
                                <div className="bg-white rounded-2xl border-2 border-stone-200 p-5 sm:p-7 shadow-xs h-full flex flex-col justify-between">
                                    <div>
                                        <div className="flex items-center justify-between gap-2 mb-1">
                                            <h3 className="text-base sm:text-lg font-serif font-bold text-stone-900 flex items-center gap-2">
                                                <CreditCard size={18} className="text-emerald-800" /> Choose Payment Method
                                            </h3>
                                            <span className="lg:hidden text-sm font-black text-[#053807] bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                                                ₹{totalPrice.toLocaleString()}
                                            </span>
                                        </div>
                                        <p className="text-xs text-stone-500 mb-5">
                                            Select UPI, Cards, Netbanking or Cash on Delivery
                                        </p>

                                        <div className="space-y-3.5 mb-5">
                                            {/* Option 1: Razorpay Online Payment */}
                                            <label
                                                className={`block p-4 sm:p-5 border-2 rounded-2xl cursor-pointer transition-all ${
                                                    paymentMethod === 'razorpay'
                                                        ? 'border-[#053807] bg-emerald-50/50 shadow-sm ring-2 ring-emerald-700/15'
                                                        : 'border-stone-200 hover:border-stone-300 bg-white'
                                                }`}
                                            >
                                                <div className="flex items-start gap-3">
                                                    <input
                                                        type="radio"
                                                        name="paymentMethod"
                                                        value="razorpay"
                                                        checked={paymentMethod === 'razorpay'}
                                                        onChange={() => {
                                                            setPaymentMethod('razorpay');
                                                            setOrderError('');
                                                        }}
                                                        className="mt-1 w-4 h-4 accent-[#053807] cursor-pointer"
                                                    />
                                                    <div className="flex-1">
                                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                                            <span className="font-bold text-stone-900 text-sm">
                                                                UPI / Cards / Netbanking (Instant)
                                                            </span>
                                                            <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                                                                Recommended • Zero Fee
                                                            </span>
                                                        </div>
                                                        <p className="text-[11px] text-stone-500 mt-1">
                                                            Fast 1-tap payment via Google Pay, PhonePe, Paytm, BHIM UPI, Credit/Debit Cards &amp; Netbanking.
                                                        </p>
                                                        <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                                                            {['Google Pay', 'PhonePe', 'Paytm UPI', 'Visa / Mastercard', 'RuPay'].map((tag) => (
                                                                <span
                                                                    key={tag}
                                                                    className="px-2 py-0.5 bg-white border border-stone-200 rounded-md text-[10px] font-bold text-stone-600"
                                                                >
                                                                    {tag}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                            </label>

                                            {/* Option 2: Cash on Delivery */}
                                            <label
                                                className={`block p-4 sm:p-5 border-2 rounded-2xl cursor-pointer transition-all ${
                                                    paymentMethod === 'COD'
                                                        ? 'border-[#053807] bg-emerald-50/50 shadow-sm ring-2 ring-emerald-700/15'
                                                        : 'border-stone-200 hover:border-stone-300 bg-white'
                                                }`}
                                            >
                                                <div className="flex items-start gap-3">
                                                    <input
                                                        type="radio"
                                                        name="paymentMethod"
                                                        value="COD"
                                                        checked={paymentMethod === 'COD'}
                                                        onChange={() => {
                                                            setPaymentMethod('COD');
                                                            setOrderError('');
                                                        }}
                                                        className="mt-1 w-4 h-4 accent-[#053807] cursor-pointer"
                                                    />
                                                    <div className="flex-1">
                                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                                            <span className="font-bold text-stone-900 text-sm inline-flex items-center gap-1.5">
                                                                <Banknote size={15} className="text-amber-700" />
                                                                Cash on Delivery (COD)
                                                            </span>
                                                            {configuredCodFee > 0 ? (
                                                                <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-full border border-amber-200">
                                                                    +₹{configuredCodFee} Fee
                                                                </span>
                                                            ) : (
                                                                <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                                                                    Pay at Doorstep
                                                                </span>
                                                            )}
                                                        </div>
                                                        <p className="text-[11px] text-stone-500 mt-1">
                                                            Pay via cash or UPI QR scan directly when your package arrives at your doorstep.
                                                        </p>
                                                    </div>
                                                </div>
                                            </label>
                                        </div>

                                        {/* Security Box */}
                                        <div className="bg-stone-50 rounded-xl p-3.5 mb-5 text-xs text-stone-600 flex gap-2.5 items-start border border-stone-200/60">
                                            <Lock size={15} className="text-emerald-800 mt-0.5 shrink-0" />
                                            <p className="text-[11px] leading-relaxed">
                                                {paymentMethod === 'razorpay'
                                                    ? '256-bit SSL encrypted checkout powered by Razorpay. Your card & UPI credentials are never stored on our servers.'
                                                    : 'Instant SMS & WhatsApp confirmation will be sent after placing your Cash on Delivery order.'}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Confirm Action Section */}
                                    <div>
                                        {(orderError || error) && (
                                            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs flex items-center justify-between gap-2 shadow-xs">
                                                <span className="font-medium">{orderError || error}</span>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setOrderError('');
                                                        clearError();
                                                    }}
                                                    className="text-red-500 hover:text-red-800 font-bold ml-2 cursor-pointer text-sm"
                                                >
                                                    ✕
                                                </button>
                                            </div>
                                        )}

                                        {/* Terms Acceptance */}
                                        <div className="mb-4">
                                            <label className="flex items-start gap-2.5 p-3 rounded-xl border border-stone-200 bg-stone-50 cursor-pointer hover:bg-stone-100/80 transition-colors">
                                                <input
                                                    type="checkbox"
                                                    checked={termsAccepted}
                                                    onChange={(e) => {
                                                        setTermsAccepted(e.target.checked);
                                                        if (orderError) setOrderError('');
                                                    }}
                                                    className="mt-0.5 w-4 h-4 accent-[#053807] cursor-pointer rounded"
                                                />
                                                <span className="text-[11px] text-stone-700 leading-snug select-none">
                                                    I agree to Hridved&apos;s{' '}
                                                    <Link to="/terms" target="_blank" rel="noopener noreferrer" className="text-emerald-800 font-bold underline">
                                                        Terms
                                                    </Link>
                                                    ,{' '}
                                                    <Link to="/return-policy" target="_blank" rel="noopener noreferrer" className="text-emerald-800 font-bold underline">
                                                        7-Day Return Policy
                                                    </Link>{' '}
                                                    &amp;{' '}
                                                    <Link to="/privacy" target="_blank" rel="noopener noreferrer" className="text-emerald-800 font-bold underline">
                                                        Privacy Policy
                                                    </Link>
                                                    .
                                                </span>
                                            </label>
                                        </div>

                                        {paymentMethod === 'razorpay' ? (
                                            <PaymentButton
                                                amount={totalPrice}
                                                orderId={activePaymentOrderId || checkoutData.orderId}
                                                customerDetails={{
                                                    name: checkoutData.address?.fullName,
                                                    email: user?.email || checkoutData.address?.email || '',
                                                    phone: checkoutData.address?.mobileNumber,
                                                }}
                                                disabled={!termsAccepted}
                                                onBeforePayment={createOrderBackend}
                                                onDismiss={() => {
                                                    setActivePaymentOrderId(null);
                                                    setCreatingOrder(false);
                                                    setOrderError('Payment window closed. You can retry UPI/Card or switch to Cash on Delivery above.');
                                                }}
                                                onSuccess={() => {
                                                    trackWebsiteEvent('purchase', {
                                                        orderId: activePaymentOrderId || checkoutData.orderId,
                                                        totalPrice,
                                                        items: cart?.cartItems || [],
                                                    });
                                                    if (clearCart) clearCart();
                                                }}
                                                onError={(err) => setErrorMessage(err)}
                                            />
                                        ) : (
                                            <AnimatedButton
                                                onClick={handleCODOrder}
                                                disabled={creatingOrder || !termsAccepted}
                                                className="w-full bg-[#053807] hover:bg-[#074609] text-white py-4 rounded-xl font-bold text-base shadow-lg transition-all flex items-center justify-center gap-2 border-none cursor-pointer disabled:opacity-50"
                                            >
                                                {creatingOrder ? (
                                                    'Confirming COD Order...'
                                                ) : (
                                                    <>
                                                        <CheckCircle2 size={18} />
                                                        <span>Confirm COD Order (₹{totalPrice.toLocaleString()})</span>
                                                        <ArrowRight size={18} />
                                                    </>
                                                )}
                                            </AnimatedButton>
                                        )}

                                        {/* Amazon / Flipkart / Meesho Buyer Protection Footer */}
                                        <div className="mt-4 pt-4 border-t border-stone-100 grid grid-cols-3 gap-2 text-center text-[10px] font-bold text-stone-600">
                                            <span className="inline-flex flex-col items-center gap-1">
                                                <ShieldCheck size={16} className="text-emerald-700" />
                                                100% Authentic
                                            </span>
                                            <span className="inline-flex flex-col items-center gap-1">
                                                <RotateCcw size={16} className="text-emerald-700" />
                                                7-Day Easy Return
                                            </span>
                                            <span className="inline-flex flex-col items-center gap-1">
                                                <Lock size={16} className="text-emerald-700" />
                                                Payment Protected
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AnimatedPage>
    );
}
