import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useCheckout } from '../context/CheckoutContext';
import CheckoutStepIndicator from '../components/CheckoutStepIndicator';
import api, { getImageUrl } from '../utils/api';
import { getCatalogProductImage } from '../utils/productImages';
import AnimatedPage from '../components/AnimatedPage';
import {
    Plus,
    Check,
    MapPin,
    Phone,
    Home,
    Building2,
    ShieldCheck,
    Truck,
    Lock,
    RotateCcw,
    ArrowRight,
    Sparkles,
} from 'lucide-react';
import { trackWebsiteEvent } from '../utils/websiteAnalytics';
import { trackLeadEvent } from '../utils/tracking';
import { prefetchCheckoutAssets } from '../utils/checkoutPrefetch';

export default function CheckoutAddressPage() {
    const navigate = useNavigate();
    const { user, openAuthModal } = useAuth();
    const { cart, calculateShipping, shippingConfig, serverTotals } = useCart();
    const {
        updateAddress,
        updateShippingMethod,
        updateStep,
        setShippingOptions,
        setErrorMessage,
        clearError,
        checkoutData,
        setOrderId,
        error,
    } = useCheckout();

    // Hydrate initial addresses immediately from memory/cache with zero loading delay
    const initialGuestAddr = useMemo(() => {
        try {
            return JSON.parse(localStorage.getItem('shippingAddress') || 'null') || checkoutData.address;
        } catch {
            return checkoutData.address;
        }
    }, []);

    const [addresses, setAddresses] = useState(() => {
        try {
            const cached = JSON.parse(localStorage.getItem('savedAddresses') || 'null');
            if (Array.isArray(cached) && cached.length > 0) return cached;
            if (initialGuestAddr) return [initialGuestAddr];
            return [];
        } catch {
            return initialGuestAddr ? [initialGuestAddr] : [];
        }
    });

    const [selectedAddressId, setSelectedAddressId] = useState(() => {
        return checkoutData.address?._id || initialGuestAddr?._id || null;
    });

    const [showForm, setShowForm] = useState(() => {
        if (!user && !checkoutData.address && !initialGuestAddr) return true;
        if (addresses.length === 0) return true;
        return false;
    });

    const [submitting, setSubmitting] = useState(false);

    const [formData, setFormData] = useState(() => ({
        fullName: initialGuestAddr?.fullName || user?.name || '',
        mobileNumber: initialGuestAddr?.mobileNumber || user?.phone || '',
        email: (user?.email && !user.email.includes('@hridved.in')) ? user.email : (initialGuestAddr?.email || ''),
        pincode: initialGuestAddr?.pincode || '',
        state: initialGuestAddr?.state || '',
        city: initialGuestAddr?.city || '',
        houseNumber: initialGuestAddr?.houseNumber || '',
        landmark: initialGuestAddr?.landmark || '',
        addressType: initialGuestAddr?.addressType || 'Home',
    }));

    const [formErrors, setFormErrors] = useState({});
    const [pincodeChecking, setPincodeChecking] = useState(false);
    const [pincodeNotice, setPincodeNotice] = useState('');

    // Price Summary Calculations
    const cartItems = cart?.cartItems || [];
    const { subtotal, mrpSavings, shippingFee, grandTotal } = useMemo(() => {
        const sub = cartItems.reduce((acc, item) => acc + (Number(item.price) || 0) * (Number(item.qty) || 1), 0);
        const mrpTot = cartItems.reduce((acc, item) => acc + (Number(item.mrp || item.price) || 0) * (Number(item.qty) || 1), 0);
        const discount = Number(checkoutData.discount || serverTotals?.discount || 0);
        const postDiscount = Math.max(0, sub - discount);
        const ship = sub === 0 ? 0 : (calculateShipping ? calculateShipping(postDiscount) : (postDiscount >= 999 ? 0 : 49));
        return {
            subtotal: sub,
            mrpSavings: Math.max(0, mrpTot - sub),
            shippingFee: ship,
            grandTotal: Math.max(0, postDiscount + ship),
        };
    }, [cartItems, checkoutData.discount, serverTotals?.discount, calculateShipping]);

    const lookupPincode = async (code) => {
        if (!/^\d{6}$/.test(code)) {
            setPincodeNotice('');
            return;
        }
        setPincodeChecking(true);
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2000);

        try {
            const resp = await fetch(`https://api.postalpincode.in/pincode/${code}`, {
                signal: controller.signal,
            });
            clearTimeout(timeoutId);
            const data = await resp.json();
            if (data && data[0] && data[0].Status === 'Success' && data[0].PostOffice?.length > 0) {
                const po = data[0].PostOffice[0];
                const detectedCity = po.District || po.Division || '';
                const detectedState = po.State || '';
                setFormData((prev) => ({
                    ...prev,
                    city: detectedCity || prev.city,
                    state: detectedState || prev.state,
                }));
                setFormErrors((prev) => ({ ...prev, city: '', state: '' }));
                setPincodeNotice(`✓ Delivery Available in ${detectedCity}, ${detectedState} (3–5 Days • COD + UPI)`);
            } else {
                setPincodeNotice('✓ Express & Standard Delivery Available across India.');
            }
        } catch {
            clearTimeout(timeoutId);
            setPincodeNotice('✓ Express & Standard Delivery Available across India.');
        } finally {
            setPincodeChecking(false);
        }
    };

    useEffect(() => {
        updateStep(1);
        prefetchCheckoutAssets();
        trackWebsiteEvent('begin_checkout', {
            cartTotal: subtotal,
            items: cartItems,
        });
        if (checkoutData.orderId) {
            setOrderId(null, null);
        }
    }, []);

    // Non-blocking address sync for logged-in users
    useEffect(() => {
        let isMounted = true;
        if (!user) return;

        const fetchAddresses = async () => {
            try {
                const { data } = await api.get('/addresses');
                if (!isMounted || !Array.isArray(data)) return;
                setAddresses(data);
                try {
                    localStorage.setItem('savedAddresses', JSON.stringify(data));
                } catch {}

                if (data.length === 0 && !initialGuestAddr) {
                    setShowForm(true);
                } else if (data.length > 0) {
                    setShowForm(false);
                }
                if (checkoutData.address?._id && data.some((a) => a._id === checkoutData.address._id)) {
                    setSelectedAddressId(checkoutData.address._id);
                } else if (data.length > 0) {
                    setSelectedAddressId(data[0]._id);
                }
            } catch {
                // Keep using local/cached addresses
            }
        };

        fetchAddresses();
        return () => {
            isMounted = false;
        };
    }, [user?._id]);

    const validateForm = () => {
        const errors = {};
        const cleanMobile = (formData.mobileNumber || '').replace(/\D/g, '').slice(-10);
        if (!formData.fullName.trim()) errors.fullName = 'Full name is required';
        if (!cleanMobile) errors.mobileNumber = 'Mobile number is required';
        else if (!/^\d{10}$/.test(cleanMobile)) errors.mobileNumber = 'Enter valid 10-digit mobile number';
        if (!formData.pincode.trim()) errors.pincode = 'Pincode is required';
        else if (!/^\d{6}$/.test(formData.pincode)) errors.pincode = 'Pincode must be 6 digits';
        if (!formData.state.trim()) errors.state = 'State is required';
        if (!formData.city.trim()) errors.city = 'City is required';
        if (!formData.houseNumber.trim()) errors.houseNumber = 'House no. / Area is required';
        setFormErrors(errors);
        if (Object.keys(errors).length > 0) {
            setErrorMessage('Please fill in all required (*) delivery details highlighted in red.');
            const firstKey = Object.keys(errors)[0];
            const el = document.querySelector(`[name="${firstKey}"]`);
            if (el) {
                el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                el.focus({ preventScroll: true });
            }
            return false;
        }
        return true;
    };

    const captureLead = (overrideData = null) => {
        const src = overrideData || formData;
        const cleanPhone = (src.mobileNumber || '').replace(/\D/g, '').slice(-10);
        if (cleanPhone.length === 10) {
            trackLeadEvent({
                actionType: 'checkout_address',
                phone: cleanPhone,
                customerName: src.fullName?.trim() || undefined,
                email: src.email?.trim() || undefined,
                city: src.city?.trim() || undefined,
                pincode: src.pincode?.trim() || undefined,
                cartItems,
                cartTotal: grandTotal || 0,
            });
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        if (name === 'mobileNumber') {
            const digits = value.replace(/\D/g, '');
            const clean = digits.length > 10 ? digits.slice(-10) : digits;
            setFormData((prev) => ({ ...prev, mobileNumber: clean }));
            if (formErrors.mobileNumber) setFormErrors((prev) => ({ ...prev, mobileNumber: '' }));
            if (clean.length === 10) captureLead({ ...formData, mobileNumber: clean });
            return;
        }
        if (name === 'pincode') {
            const clean = value.replace(/\D/g, '').slice(0, 6);
            setFormData((prev) => ({ ...prev, pincode: clean }));
            if (clean.length === 6) {
                lookupPincode(clean);
            } else {
                setPincodeNotice('');
            }
            if (formErrors.pincode) setFormErrors((prev) => ({ ...prev, pincode: '' }));
            return;
        }

        setFormData((prev) => ({ ...prev, [name]: value }));
        if (formErrors[name]) setFormErrors((prev) => ({ ...prev, [name]: '' }));
    };

    // Background courier serviceability warmup (never blocks user navigation)
    const warmServiceabilityInBackground = (addr) => {
        if (!addr?.pincode) return;
        const totalWeight = cartItems.reduce((acc, item) => acc + Number(item.weight || 0.5) * (Number(item.qty) || 1), 0);
        api.post('/shipping/serviceability', {
            pincode: addr.pincode,
            weight: totalWeight || 0.5,
            value: subtotal,
        })
            .then(({ data }) => {
                if (Array.isArray(data?.shippingOptions) && data.shippingOptions.length > 0) {
                    setShippingOptions(data.shippingOptions);
                }
            })
            .catch(() => {});
    };

    const proceedToPaymentWithAddress = (addr) => {
        updateAddress(addr);
        try {
            localStorage.setItem('shippingAddress', JSON.stringify(addr));
        } catch {}

        const methodLabel = shippingFee === 0 ? 'Standard Express (Free)' : 'Standard Express';
        updateShippingMethod('Standard', shippingFee, 'Delhivery / Xpressbees');
        setShippingOptions([
            {
                type: 'Standard',
                days: '3-5 Days',
                charge: shippingFee,
                description: methodLabel,
                provider: 'Delhivery / Xpressbees',
            },
        ]);

        trackWebsiteEvent('add_shipping_info', { shippingMethod: 'Standard', pincode: addr.pincode });
        warmServiceabilityInBackground(addr);
        updateStep(2);
        navigate('/checkout/payment');
    };

    const handleSubmitForm = async (e) => {
        e.preventDefault();
        await handleContinue();
    };

    const handleContinue = async () => {
        if (showForm) {
            if (!validateForm()) return;
            try {
                setSubmitting(true);
                clearError();
                const cleanPayload = {
                    ...formData,
                    mobileNumber: (formData.mobileNumber || '').replace(/\D/g, '').slice(-10),
                };
                captureLead(cleanPayload);

                let savedAddr = null;
                if (user) {
                    const { data } = await api.post('/addresses', cleanPayload);
                    const nextList = [...addresses, data];
                    setAddresses(nextList);
                    try {
                        localStorage.setItem('savedAddresses', JSON.stringify(nextList));
                    } catch {}
                    setSelectedAddressId(data._id);
                    savedAddr = data;
                } else {
                    const guestAddr = { ...cleanPayload, _id: 'guest_' + Date.now() };
                    setAddresses([guestAddr]);
                    setSelectedAddressId(guestAddr._id);
                    savedAddr = guestAddr;
                }

                setShowForm(false);
                proceedToPaymentWithAddress(savedAddr);
                return;
            } catch (err) {
                console.error('Error saving address:', err);
                setErrorMessage(err.response?.data?.message || 'Failed to save address');
                return;
            } finally {
                setSubmitting(false);
            }
        }

        if (!selectedAddressId) {
            setErrorMessage('Please select or add a delivery address');
            return;
        }

        try {
            setSubmitting(true);
            clearError();
            const selectedAddr = addresses.find((a) => a._id === selectedAddressId);
            if (selectedAddr) {
                proceedToPaymentWithAddress(selectedAddr);
            } else {
                setErrorMessage('Please select a valid delivery address');
            }
        } catch (err) {
            console.error('Error:', err);
            setErrorMessage('Failed to proceed');
        } finally {
            setSubmitting(false);
        }
    };

    const totalItemCount = cartItems.reduce((sum, it) => sum + (Number(it.qty) || 1), 0);

    return (
        <AnimatedPage>
            <div className="bg-[#FDFBF7] min-h-screen py-5 sm:py-8 pb-28 lg:pb-12 font-body">
                <div className="container mx-auto px-4 max-w-6xl">
                    <CheckoutStepIndicator activeStep={1} />

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                        {/* Left Column: Address Selection & Fast Form */}
                        <div data-vue-reveal className="lg:col-span-7 bg-white rounded-[1.25rem] shadow-sm border border-[#E6E1D5] p-5 sm:p-8">
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-5 pb-4 border-b border-stone-100">
                                <div>
                                    <h1 className="text-2xl sm:text-4xl font-display text-[#111827]">
                                        Delivery Details
                                    </h1>
                                    <p className="text-xs text-stone-500 mt-0.5">
                                        Fast doorstep dispatch across India • Pay via UPI, Card or Cash on Delivery
                                    </p>
                                </div>
                                {!user && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            openAuthModal &&
                                            openAuthModal({
                                                title: 'Sign In with Phone',
                                                description: 'Log in to auto-fill saved addresses and track orders',
                                            })
                                        }
                                        className="text-xs font-bold text-[#053807] hover:underline cursor-pointer shrink-0"
                                    >
                                        Have an account? Sign In →
                                    </button>
                                )}
                            </div>

                            {error && (
                                <div
                                    role="alert"
                                    className="mb-5 p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs sm:text-sm font-medium flex items-center justify-between gap-2"
                                >
                                    <span>{error}</span>
                                    <button
                                        type="button"
                                        onClick={clearError}
                                        className="text-red-500 hover:text-red-800 font-bold cursor-pointer"
                                    >
                                        ✕
                                    </button>
                                </div>
                            )}

                            {/* Saved / Cached Addresses */}
                            {addresses.length > 0 && !showForm && (
                                <div className="mb-6">
                                    <h2 className="text-sm font-bold text-stone-800 uppercase tracking-wider mb-3 flex items-center gap-2">
                                        <MapPin size={16} className="text-[#053807]" />
                                        {user ? 'Select Saved Delivery Address' : 'Your Saved Delivery Address'}
                                    </h2>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-5">
                                        {addresses.map((address) => {
                                            const isSelected = selectedAddressId === address._id;
                                            return (
                                                <div
                                                    key={address._id}
                                                    onClick={() => setSelectedAddressId(address._id)}
                                                    className={`border-2 rounded-2xl p-4 cursor-pointer transition-all relative flex flex-col justify-between ${
                                                        isSelected
                                                            ? 'border-[#053807] bg-emerald-50/40 shadow-sm ring-2 ring-emerald-700/15'
                                                            : 'border-stone-200 hover:border-stone-300 bg-white'
                                                    }`}
                                                >
                                                    {isSelected && (
                                                        <div className="absolute top-3 right-3 bg-[#053807] text-white rounded-full p-1">
                                                            <Check size={12} strokeWidth={3} />
                                                        </div>
                                                    )}

                                                    <div>
                                                        <div className="flex items-center gap-2 mb-1.5 pr-6">
                                                            <span className="font-bold text-sm text-stone-900">
                                                                {address.fullName}
                                                            </span>
                                                            <span className="text-[10px] bg-stone-200 text-stone-700 px-2 py-0.5 rounded uppercase font-bold tracking-wider">
                                                                {address.addressType || 'Home'}
                                                            </span>
                                                        </div>
                                                        <div className="text-xs text-stone-600 space-y-0.5 mb-2.5 leading-relaxed">
                                                            <p>
                                                                {address.houseNumber}
                                                                {address.landmark && `, ${address.landmark}`}
                                                            </p>
                                                            <p className="font-medium text-stone-800">
                                                                {address.city}, {address.state} - {address.pincode}
                                                            </p>
                                                        </div>
                                                        <div className="flex items-center gap-1.5 text-xs text-emerald-900 font-semibold">
                                                            <Phone size={12} /> +91 {address.mobileNumber}
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {/* Add New Address Button or Form */}
                            {!showForm ? (
                                <div className="space-y-4">
                                    <button
                                        type="button"
                                        onClick={() => setShowForm(true)}
                                        className="w-full border-2 border-dashed border-[#053807]/30 text-[#053807] rounded-2xl p-3.5 flex items-center justify-center gap-2 hover:bg-emerald-50/50 text-xs sm:text-sm font-bold transition-all cursor-pointer"
                                    >
                                        <Plus size={18} /> Add a New Delivery Address
                                    </button>

                                    <button
                                        type="button"
                                        onClick={handleContinue}
                                        disabled={!selectedAddressId || submitting}
                                        className="hidden lg:flex w-full bg-[#053807] hover:bg-[#074609] text-white py-4 rounded-2xl font-bold text-sm uppercase tracking-wider shadow-lg transition-all items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                                    >
                                        <span>{submitting ? 'Proceeding...' : 'Deliver Here & Continue to Payment'}</span>
                                        <ArrowRight size={18} />
                                    </button>
                                </div>
                            ) : (
                                <div className="bg-stone-50/70 rounded-2xl p-4 sm:p-6 border border-stone-200/80">
                                    <div className="flex justify-between items-center mb-4">
                                        <h3 className="font-bold text-stone-900 text-sm sm:text-base">
                                            Enter Delivery Details
                                        </h3>
                                        {addresses.length > 0 && (
                                            <button
                                                type="button"
                                                onClick={() => setShowForm(false)}
                                                className="text-stone-500 hover:text-red-600 text-xs font-bold cursor-pointer"
                                            >
                                                Use Saved Address
                                            </button>
                                        )}
                                    </div>

                                    <form id="checkout-address-form" onSubmit={handleSubmitForm} className="space-y-5">
                                        {/* Contact Group */}
                                        <div className="space-y-3">
                                            <h4 className="text-[11px] font-black text-[#053807] uppercase tracking-wider border-l-2 border-[#053807] pl-2">
                                                Contact Details
                                            </h4>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                <div>
                                                    <label className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block mb-1">
                                                        Full Name *
                                                    </label>
                                                    <input
                                                        type="text"
                                                        name="fullName"
                                                        autoComplete="name"
                                                        value={formData.fullName}
                                                        onChange={handleInputChange}
                                                        onBlur={() => captureLead()}
                                                        placeholder="e.g. Rahul Sharma"
                                                        className={`w-full px-3.5 py-2.5 text-sm rounded-xl border bg-white outline-none transition ${
                                                            formErrors.fullName ? 'border-red-500 bg-red-50/30' : 'border-stone-200 focus:border-[#053807]'
                                                        }`}
                                                    />
                                                    {formErrors.fullName && <span className="text-[10px] text-red-500 font-bold">{formErrors.fullName}</span>}
                                                </div>

                                                <div>
                                                    <label className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block mb-1">
                                                        Mobile Number (For Tracking) *
                                                    </label>
                                                    <input
                                                        type="tel"
                                                        inputMode="numeric"
                                                        autoComplete="tel"
                                                        name="mobileNumber"
                                                        value={formData.mobileNumber}
                                                        onChange={handleInputChange}
                                                        onBlur={() => captureLead()}
                                                        placeholder="10-digit mobile"
                                                        className={`w-full px-3.5 py-2.5 text-sm rounded-xl border bg-white outline-none transition ${
                                                            formErrors.mobileNumber ? 'border-red-500 bg-red-50/30' : 'border-stone-200 focus:border-[#053807]'
                                                        }`}
                                                    />
                                                    {formErrors.mobileNumber && <span className="text-[10px] text-red-500 font-bold">{formErrors.mobileNumber}</span>}
                                                </div>
                                            </div>

                                            <div>
                                                <label className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block mb-1">
                                                    Email (Optional — Order Invoice)
                                                </label>
                                                <input
                                                    type="email"
                                                    name="email"
                                                    autoComplete="email"
                                                    value={formData.email}
                                                    onChange={handleInputChange}
                                                    onBlur={() => captureLead()}
                                                    placeholder="e.g. rahul@gmail.com"
                                                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-stone-200 bg-white focus:border-[#053807] outline-none transition"
                                                />
                                            </div>
                                        </div>

                                        {/* Address Group */}
                                        <div className="space-y-3">
                                            <h4 className="text-[11px] font-black text-[#053807] uppercase tracking-wider border-l-2 border-[#053807] pl-2">
                                                Delivery Location
                                            </h4>
                                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                                <div>
                                                    <div className="flex items-center justify-between mb-1">
                                                        <label className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">Pincode *</label>
                                                        {pincodeChecking && <span className="text-[10px] text-emerald-700 font-bold animate-pulse">Auto-filling...</span>}
                                                    </div>
                                                    <input
                                                        type="text"
                                                        inputMode="numeric"
                                                        autoComplete="postal-code"
                                                        name="pincode"
                                                        value={formData.pincode}
                                                        onChange={handleInputChange}
                                                        placeholder="6 digits"
                                                        maxLength={6}
                                                        className={`w-full px-3.5 py-2.5 text-sm rounded-xl border bg-white outline-none transition ${
                                                            formErrors.pincode ? 'border-red-500 bg-red-50/30' : 'border-stone-200 focus:border-[#053807]'
                                                        }`}
                                                    />
                                                    {formErrors.pincode && <span className="text-[10px] text-red-500 font-bold">{formErrors.pincode}</span>}
                                                </div>

                                                <div>
                                                    <label className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block mb-1">
                                                        City *
                                                    </label>
                                                    <input
                                                        type="text"
                                                        name="city"
                                                        value={formData.city}
                                                        onChange={handleInputChange}
                                                        placeholder="e.g. Ahmedabad"
                                                        className={`w-full px-3.5 py-2.5 text-sm rounded-xl border bg-white outline-none transition ${
                                                            formErrors.city ? 'border-red-500 bg-red-50/30' : 'border-stone-200 focus:border-[#053807]'
                                                        }`}
                                                    />
                                                    {formErrors.city && <span className="text-[10px] text-red-500 font-bold">{formErrors.city}</span>}
                                                </div>

                                                <div>
                                                    <label className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block mb-1">
                                                        State *
                                                    </label>
                                                    <input
                                                        type="text"
                                                        name="state"
                                                        value={formData.state}
                                                        onChange={handleInputChange}
                                                        placeholder="e.g. Gujarat"
                                                        className={`w-full px-3.5 py-2.5 text-sm rounded-xl border bg-white outline-none transition ${
                                                            formErrors.state ? 'border-red-500 bg-red-50/30' : 'border-stone-200 focus:border-[#053807]'
                                                        }`}
                                                    />
                                                    {formErrors.state && <span className="text-[10px] text-red-500 font-bold">{formErrors.state}</span>}
                                                </div>
                                            </div>

                                            {pincodeNotice && (
                                                <p className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
                                                    {pincodeNotice}
                                                </p>
                                            )}

                                            <div>
                                                <label className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block mb-1">
                                                    House No., Building, Street / Area *
                                                </label>
                                                <input
                                                    type="text"
                                                    name="houseNumber"
                                                    autoComplete="street-address"
                                                    value={formData.houseNumber}
                                                    onChange={handleInputChange}
                                                    placeholder="House no., Society / Building, Road, Area"
                                                    className={`w-full px-3.5 py-2.5 text-sm rounded-xl border bg-white outline-none transition ${
                                                        formErrors.houseNumber ? 'border-red-500 bg-red-50/30' : 'border-stone-200 focus:border-[#053807]'
                                                    }`}
                                                />
                                                {formErrors.houseNumber && <span className="text-[10px] text-red-500 font-bold">{formErrors.houseNumber}</span>}
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
                                                <div>
                                                    <label className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block mb-1">
                                                        Landmark (Optional)
                                                    </label>
                                                    <input
                                                        type="text"
                                                        name="landmark"
                                                        value={formData.landmark}
                                                        onChange={handleInputChange}
                                                        placeholder="e.g. Near City Mall"
                                                        className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-stone-200 bg-white focus:border-[#053807] outline-none transition"
                                                    />
                                                </div>

                                                <div className="flex gap-2">
                                                    {['Home', 'Office'].map((type) => (
                                                        <button
                                                            key={type}
                                                            type="button"
                                                            onClick={() => setFormData((prev) => ({ ...prev, addressType: type }))}
                                                            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                                                                formData.addressType === type
                                                                    ? 'bg-[#053807] text-white border-[#053807]'
                                                                    : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-50'
                                                            }`}
                                                        >
                                                            {type === 'Home' ? <Home size={14} /> : <Building2 size={14} />}
                                                            {type}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={submitting}
                                            className="hidden lg:flex w-full bg-[#053807] hover:bg-[#074609] text-white py-4 rounded-2xl font-bold text-sm uppercase tracking-wider shadow-lg transition-all items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                                        >
                                            <span>{submitting ? 'Saving Address...' : 'Deliver Here & Continue to Payment'}</span>
                                            <ArrowRight size={18} />
                                        </button>
                                    </form>
                                </div>
                            )}
                        </div>

                        {/* Right Column: Amazon / Flipkart Style Sticky Order Summary & Trust Badges */}
                        <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-24">
                            <div className="bg-white rounded-3xl shadow-sm border border-stone-200/80 p-5 sm:p-6">
                                <div className="flex items-center justify-between mb-4 pb-3 border-b border-stone-100">
                                    <h3 className="text-xs font-black text-stone-800 uppercase tracking-wider">
                                        Order Summary ({totalItemCount} item{totalItemCount === 1 ? '' : 's'})
                                    </h3>
                                    <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                                        {shippingFee === 0 ? 'FREE Delivery' : `₹${shippingFee} Delivery`}
                                    </span>
                                </div>

                                {/* Items Preview with Thumbnails */}
                                {cartItems.length > 0 && (
                                    <div className="space-y-3 mb-4 max-h-52 overflow-y-auto pr-1">
                                        {cartItems.map((item) => (
                                            <div key={item.product || item._id} className="flex items-center gap-3 pb-2.5 border-b border-stone-100 last:border-0 last:pb-0">
                                                <img
                                                    src={getImageUrl(getCatalogProductImage(item) || item.image)}
                                                    alt={item.name}
                                                    className="w-12 h-12 rounded-xl object-contain bg-[#FDFBF7] border border-stone-100 shrink-0 p-1"
                                                />
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-xs font-bold text-stone-900 truncate">{item.name}</p>
                                                    <p className="text-[11px] text-stone-500">Qty: {item.qty}</p>
                                                </div>
                                                <span className="text-xs font-bold text-stone-900 shrink-0">
                                                    ₹{((Number(item.price) || 0) * (Number(item.qty) || 1)).toLocaleString()}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* Pricing Breakdown */}
                                <div className="space-y-2 text-xs pt-3 border-t border-stone-200">
                                    <div className="flex justify-between text-stone-600">
                                        <span>Items Subtotal</span>
                                        <span className="font-bold text-stone-900">₹{subtotal.toLocaleString()}</span>
                                    </div>

                                    {mrpSavings > 0 && (
                                        <div className="flex justify-between text-emerald-700 font-semibold">
                                            <span>MRP Discount</span>
                                            <span>-₹{mrpSavings.toLocaleString()}</span>
                                        </div>
                                    )}

                                    {Number(checkoutData.discount || serverTotals?.discount || 0) > 0 && (
                                        <div className="flex justify-between text-emerald-700 font-bold">
                                            <span>Coupon ({checkoutData.coupon?.code || 'Applied'})</span>
                                            <span>-₹{Number(checkoutData.discount || serverTotals?.discount).toLocaleString()}</span>
                                        </div>
                                    )}

                                    <div className="flex justify-between text-stone-600">
                                        <span>Delivery Charges</span>
                                        <span className={`font-bold ${shippingFee === 0 ? 'text-emerald-700' : 'text-stone-900'}`}>
                                            {shippingFee === 0 ? 'FREE' : `₹${shippingFee}`}
                                        </span>
                                    </div>

                                    <div className="flex justify-between text-stone-500">
                                        <span>GST &amp; Taxes</span>
                                        <span className="font-semibold text-emerald-800">Included</span>
                                    </div>

                                    <div className="border-t border-stone-200 pt-3 mt-2 flex justify-between items-baseline">
                                        <span className="text-sm font-bold text-stone-900">Total Payable</span>
                                        <span className="text-xl font-black text-[#053807]">₹{grandTotal.toLocaleString()}</span>
                                    </div>

                                    {mrpSavings > 0 && (
                                        <div className="mt-2 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 text-[11px] font-bold text-emerald-800 flex items-center gap-1.5">
                                            <Sparkles size={13} className="text-amber-500 shrink-0" />
                                            <span>You save ₹{mrpSavings.toLocaleString()} on this order!</span>
                                        </div>
                                    )}
                                </div>

                                {/* Estimated Delivery Pill */}
                                <div className="mt-4 p-3 rounded-xl bg-stone-50 border border-stone-200/70 flex items-center gap-2.5 text-xs text-stone-700">
                                    <Truck size={16} className="text-[#053807] shrink-0" />
                                    <span>
                                        Estimated Delivery in <strong className="text-stone-900">3–5 Business Days</strong> via Delhivery / Xpressbees
                                    </span>
                                </div>
                            </div>

                            {/* Trust Assurance Card */}
                            <div className="bg-white rounded-2xl border border-stone-200/80 p-4 grid grid-cols-3 gap-2 text-center text-[10px] font-bold text-stone-600">
                                <div className="flex flex-col items-center gap-1">
                                    <ShieldCheck size={17} className="text-emerald-700" />
                                    <span>100% Authentic</span>
                                </div>
                                <div className="flex flex-col items-center gap-1">
                                    <RotateCcw size={17} className="text-emerald-700" />
                                    <span>7-Day Return</span>
                                </div>
                                <div className="flex flex-col items-center gap-1">
                                    <Lock size={17} className="text-emerald-700" />
                                    <span>Razorpay SSL</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sticky Mobile Bottom Checkout Action Bar */}
                <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-stone-200 shadow-[0_-8px_24px_rgba(0,0,0,0.08)] px-4 py-3 flex items-center justify-between gap-3">
                    <div>
                        <p className="text-[10px] font-bold uppercase text-stone-500">Total Payable</p>
                        <p className="text-lg font-black text-[#053807] leading-tight">₹{grandTotal.toLocaleString()}</p>
                    </div>
                    <button
                        type="button"
                        onClick={handleContinue}
                        disabled={submitting || (!showForm && !selectedAddressId)}
                        className="flex-1 max-w-[230px] bg-[#053807] hover:bg-[#074609] text-white py-3.5 px-5 rounded-xl font-bold text-xs uppercase tracking-wider shadow-md flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                    >
                        <span>{submitting ? 'Saving...' : 'Continue to Pay'}</span>
                        <ArrowRight size={15} />
                    </button>
                </div>
            </div>
        </AnimatedPage>
    );
}
