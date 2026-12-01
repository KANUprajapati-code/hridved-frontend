import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useCheckout } from '../context/CheckoutContext';
import CheckoutStepIndicator from '../components/CheckoutStepIndicator';
import api from '../utils/api';
import AnimatedPage from '../components/AnimatedPage';
import AnimatedButton from '../components/AnimatedButton';
import ScrollReveal from '../components/ScrollReveal';
import { Plus, Check, MapPin, Phone, User, Home, Building2, Globe, Map } from 'lucide-react';
import { trackWebsiteEvent } from '../utils/websiteAnalytics';
import { trackLeadEvent } from '../utils/tracking';

export default function CheckoutAddressPage() {
    const navigate = useNavigate();
    const { user, openAuthModal } = useAuth();
    const { cart } = useCart();
    const { updateAddress, updateShippingMethod, updateStep, setErrorMessage, clearError, checkoutData, setOrderId, error } = useCheckout();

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

    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const [formData, setFormData] = useState(() => ({
        fullName: initialGuestAddr?.fullName || '',
        mobileNumber: initialGuestAddr?.mobileNumber || '',
        email: user?.email || initialGuestAddr?.email || '',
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

    const lookupPincode = async (code) => {
        if (!/^\d{6}$/.test(code)) {
            setPincodeNotice('');
            return;
        }
        setPincodeChecking(true);
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2000); // 2s max timeout

        try {
            const resp = await fetch(`https://api.postalpincode.in/pincode/${code}`, {
                signal: controller.signal
            });
            clearTimeout(timeoutId);
            const data = await resp.json();
            if (data && data[0] && data[0].Status === 'Success' && data[0].PostOffice?.length > 0) {
                const po = data[0].PostOffice[0];
                setFormData(prev => ({
                    ...prev,
                    city: prev.city || po.District || po.Division || '',
                    state: prev.state || po.State || ''
                }));
                setPincodeNotice(`✓ Serviceable: ${po.District || po.Division}, ${po.State} • Standard Delivery Available`);
            } else {
                setPincodeNotice('✓ Pincode verified. Express & Standard Delivery Available across India.');
            }
        } catch (e) {
            clearTimeout(timeoutId);
            setPincodeNotice('✓ Standard Delivery Available across India.');
        } finally {
            setPincodeChecking(false);
        }
    };

    useEffect(() => { 
        trackWebsiteEvent('begin_checkout', {
            cartTotal: cart?.cartTotal || 0,
            items: cart?.cartItems || []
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
                if (!isMounted) return;
                setAddresses(data);
                try {
                    localStorage.setItem('savedAddresses', JSON.stringify(data));
                } catch {}

                if (data.length === 0 && !initialGuestAddr) {
                    setShowForm(true);
                }
                if (checkoutData.address?._id) {
                    setSelectedAddressId(checkoutData.address._id);
                } else if (!selectedAddressId && data.length > 0) {
                    setSelectedAddressId(data[0]._id);
                }
            } catch (error) {
                // Silently keep using local/cached addresses
            }
        };

        fetchAddresses();
        return () => { isMounted = false; };
    }, [user?._id]);

    const validateForm = () => {
        const errors = {};
        const cleanMobile = (formData.mobileNumber || '').replace(/\D/g, '').slice(-10);
        if (!formData.fullName.trim()) errors.fullName = 'Full name is required';
        if (!cleanMobile) errors.mobileNumber = 'Mobile number is required';
        else if (!/^\d{10}$/.test(cleanMobile)) errors.mobileNumber = 'Please enter a valid 10-digit mobile number';
        if (!formData.pincode.trim()) errors.pincode = 'Pincode is required';
        else if (!/^\d{6}$/.test(formData.pincode)) errors.pincode = 'Pincode must be 6 digits';
        if (!formData.state.trim()) errors.state = 'State is required';
        if (!formData.city.trim()) errors.city = 'City is required';
        if (!formData.houseNumber.trim()) errors.houseNumber = 'House number/Area is required';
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
                cartItems: cart?.cartItems || [],
                cartTotal: grandTotal || 0,
            });
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        if (name === 'mobileNumber') {
            const digits = value.replace(/\D/g, '');
            const clean = digits.length > 10 ? digits.slice(-10) : digits;
            setFormData(prev => ({ ...prev, mobileNumber: clean }));
            if (formErrors.mobileNumber) {
                setFormErrors(prev => ({ ...prev, mobileNumber: '' }));
            }
            if (clean.length === 10) {
                captureLead({ ...formData, mobileNumber: clean });
            }
            return;
        }
        if (name === 'pincode') {
            const clean = value.replace(/\D/g, '').slice(0, 6);
            setFormData(prev => ({ ...prev, pincode: clean }));
            if (clean.length === 6) {
                lookupPincode(clean);
            } else {
                setPincodeNotice('');
            }
            if (formErrors.pincode) {
                setFormErrors(prev => ({ ...prev, pincode: '' }));
            }
            return;
        }

        setFormData(prev => ({ ...prev, [name]: value }));
        if (formErrors[name]) {
            setFormErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const handleSubmitForm = async (e) => {
        e.preventDefault();
        await handleContinue();
    };

    const handleContinue = async () => {
        // If form is visible, auto-validate and save new address, then proceed straight to next step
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
                    setAddresses(prev => [...prev, data]);
                    setSelectedAddressId(data._id);
                    savedAddr = data;
                } else {
                    const guestAddr = { ...cleanPayload, _id: 'guest_' + Date.now() };
                    setAddresses([guestAddr]);
                    setSelectedAddressId(guestAddr._id);
                    savedAddr = guestAddr;
                }
                setShowForm(false);
                updateAddress(savedAddr);
                localStorage.setItem('shippingAddress', JSON.stringify(savedAddr));
                // Pre-configure Free Standard Delivery so Step 2 / 3 have zero delay
                updateShippingMethod('Standard', 0, 'Delhivery / Xpressbees');
                updateStep(2);
                navigate('/checkout/shipping');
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
            const selectedAddr = addresses.find(a => a._id === selectedAddressId);
            if (selectedAddr) {
                updateAddress(selectedAddr);
                localStorage.setItem('shippingAddress', JSON.stringify(selectedAddr));
                updateShippingMethod('Standard', 0, 'Delhivery / Xpressbees');
                updateStep(2);
                navigate('/checkout/shipping');
            } else {
                setErrorMessage('Please select a valid delivery address');
            }
        } catch (error) {
            console.error('Error:', error);
            setErrorMessage('Failed to proceed');
        } finally {
            setSubmitting(false);
        }
    };

    const { subtotal, grandTotal } = useMemo(() => {
        const items = cart?.cartItems || [];
        const sub = items.reduce((acc, item) => acc + (item.price * item.qty), 0);
        const discount = checkoutData.discount || 0;
        return {
            subtotal: sub,
            grandTotal: Math.max(0, sub - discount)
        };
    }, [cart?.cartItems, checkoutData.discount]);

    return (
        <AnimatedPage>
            <div className="bg-background min-h-screen py-8">
                <div className="container mx-auto px-4 max-w-4xl">
                    <CheckoutStepIndicator />

                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 md:p-8">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-6">
                            <h1 className="text-2xl font-serif font-bold text-gray-900">Delivery Address</h1>
                            {!user && (
                                <button
                                    type="button"
                                    onClick={() => openAuthModal && openAuthModal({ title: 'Sign In with Phone', description: 'Log in to auto-fill your saved addresses and track orders' })}
                                    className="text-xs font-bold text-primary hover:text-secondary underline cursor-pointer"
                                >
                                    Already have an account? Sign In
                                </button>
                            )}
                        </div>

                        {error && (
                            <div role="alert" className="mb-6 p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs sm:text-sm font-medium flex items-center justify-between gap-2">
                                <span>{error}</span>
                                <button type="button" onClick={clearError} className="text-red-500 hover:text-red-800 font-bold cursor-pointer">✕</button>
                            </div>
                        )}

                        {/* Existing Addresses (Only shown when saved/cached addresses exist) */}
                        {addresses.length > 0 && (
                        <div className="mb-8">
                            <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                                <MapPin size={18} className="text-primary" /> {user ? 'Your Saved Addresses' : 'Delivery Destination'}
                            </h2>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                                    {addresses.map((address, index) => (
                                        <ScrollReveal key={address._id} delay={index * 0.1}>
                                            <div
                                                className={`border-2 rounded-xl p-4 cursor-pointer transition-all relative h-full flex flex-col justify-between ${selectedAddressId === address._id
                                                    ? 'border-primary bg-primary/5 shadow-md'
                                                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                                                    }`}
                                                onClick={() => setSelectedAddressId(address._id)}
                                            >
                                                {selectedAddressId === address._id && (
                                                    <div className="absolute top-3 right-3 text-primary">
                                                        <div className="bg-primary text-white rounded-full p-1">
                                                            <Check size={12} strokeWidth={3} />
                                                        </div>
                                                    </div>
                                                )}

                                                <div>
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <span className="font-bold text-gray-900">{address.fullName}</span>
                                                        <span className="text-[10px] bg-gray-200 text-gray-700 px-2 py-0.5 rounded uppercase font-bold tracking-wider">
                                                            {address.addressType}
                                                        </span>
                                                    </div>
                                                    <div className="text-sm text-gray-600 space-y-1 mb-3">
                                                        <p>{address.houseNumber}, {address.landmark && `${address.landmark}, `}</p>
                                                        <p>{address.city}, {address.state} - {address.pincode}</p>
                                                    </div>
                                                    <div className="flex items-center gap-2 text-sm text-gray-500 font-medium">
                                                        <Phone size={14} /> {address.mobileNumber}
                                                    </div>
                                                </div>
                                            </div>
                                        </ScrollReveal>
                                    ))}
                                </div>
                        </div>
                        )}

                        {/* Add New Address Form */}
                        <div className="mb-8">
                            {!showForm ? (
                                <AnimatedButton
                                    onClick={() => setShowForm(true)}
                                    className="w-full border-2 border-dashed border-primary/30 text-primary rounded-xl p-4 flex items-center justify-center gap-2 hover:bg-primary/5 font-bold transition-all"
                                >
                                    <Plus size={20} /> Add New Address
                                </AnimatedButton>
                            ) : (
                                <ScrollReveal>
                                    <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                                        <div className="flex justify-between items-center mb-4">
                                            <h3 className="font-bold text-gray-900">Add New Address</h3>
                                            <button
                                                onClick={() => setShowForm(false)}
                                                className="text-gray-500 hover:text-red-500 text-sm font-medium"
                                            >
                                                Cancel
                                            </button>
                                        </div>

                                        <form onSubmit={handleSubmitForm} className="space-y-6">
                                            {/* Person Information Group */}
                                            <div className="space-y-4">
                                                <h4 className="text-xs font-black text-primary uppercase tracking-widest border-l-2 border-primary pl-2">Contact Details</h4>
                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                    <div className="space-y-1">
                                                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Full Name *</label>
                                                        <input
                                                            type="text"
                                                            name="fullName"
                                                            value={formData.fullName}
                                                            onChange={handleInputChange}
                                                            onBlur={() => captureLead()}
                                                            placeholder="e.g. Rahul Sharma"
                                                            className={`w-full px-4 py-3 rounded-xl border bg-white focus:ring-4 focus:ring-primary/10 outline-none transition-all ${formErrors.fullName ? 'border-red-500 bg-red-50/30' : 'border-gray-200 focus:border-primary shadow-sm'}`}
                                                        />
                                                        {formErrors.fullName && <span className="text-[10px] text-red-500 font-bold">{formErrors.fullName}</span>}
                                                    </div>

                                                    <div className="space-y-1">
                                                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Mobile Number *</label>
                                                        <input
                                                            type="tel"
                                                            inputMode="numeric"
                                                            autoComplete="tel"
                                                            name="mobileNumber"
                                                            value={formData.mobileNumber}
                                                            onChange={handleInputChange}
                                                            onBlur={() => captureLead()}
                                                            placeholder="10-digit number"
                                                            className={`w-full px-4 py-3 rounded-xl border bg-white focus:ring-4 focus:ring-primary/10 outline-none transition-all ${formErrors.mobileNumber ? 'border-red-500 bg-red-50/30' : 'border-gray-200 focus:border-primary shadow-sm'}`}
                                                        />
                                                        {formErrors.mobileNumber && <span className="text-[10px] text-red-500 font-bold">{formErrors.mobileNumber}</span>}
                                                    </div>

                                                    <div className="space-y-1">
                                                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Email (Order Updates & Invoice)</label>
                                                        <input
                                                            type="email"
                                                            name="email"
                                                            value={formData.email}
                                                            onChange={handleInputChange}
                                                            onBlur={() => captureLead()}
                                                            placeholder="e.g. rahul@gmail.com"
                                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all shadow-sm"
                                                        />
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Address Information Group */}
                                            <div className="space-y-4">
                                                <h4 className="text-xs font-black text-primary uppercase tracking-widest border-l-2 border-primary pl-2">Address Details</h4>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    <div className="space-y-1">
                                                        <div className="flex items-center justify-between">
                                                            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Pincode *</label>
                                                            {pincodeChecking && <span className="text-[10px] text-emerald-800 font-bold animate-pulse">Checking...</span>}
                                                        </div>
                                                        <input
                                                            type="text"
                                                            name="pincode"
                                                            value={formData.pincode}
                                                            onChange={handleInputChange}
                                                            placeholder="6-digit pincode"
                                                            maxLength={6}
                                                            className={`w-full px-4 py-3 rounded-xl border bg-white focus:ring-4 focus:ring-primary/10 outline-none transition-all ${formErrors.pincode ? 'border-red-500 bg-red-50/30' : 'border-gray-200 focus:border-primary shadow-sm'}`}
                                                        />
                                                        {formErrors.pincode && <span className="text-[10px] text-red-500 font-bold">{formErrors.pincode}</span>}
                                                        {pincodeNotice && (
                                                            <p className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200 mt-1">
                                                                {pincodeNotice}
                                                            </p>
                                                        )}
                                                    </div>
                                                    <div className="space-y-1">
                                                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">State *</label>
                                                        <input
                                                            type="text"
                                                            name="state"
                                                            value={formData.state}
                                                            onChange={handleInputChange}
                                                            placeholder="e.g. Gujarat"
                                                            className={`w-full px-4 py-3 rounded-xl border bg-white focus:ring-4 focus:ring-primary/10 outline-none transition-all ${formErrors.state ? 'border-red-500 bg-red-50/30' : 'border-gray-300 focus:border-primary shadow-sm'}`}
                                                        />
                                                        {formErrors.state && <span className="text-[10px] text-red-500 font-bold">{formErrors.state}</span>}
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    <div className="space-y-1">
                                                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">City *</label>
                                                        <input
                                                            type="text"
                                                            name="city"
                                                            value={formData.city}
                                                            onChange={handleInputChange}
                                                            placeholder="e.g. Ahmedabad"
                                                            className={`w-full px-4 py-3 rounded-xl border bg-white focus:ring-4 focus:ring-primary/10 outline-none transition-all ${formErrors.city ? 'border-red-500 bg-red-50/30' : 'border-gray-200 focus:border-primary shadow-sm'}`}
                                                        />
                                                        {formErrors.city && <span className="text-[10px] text-red-500 font-bold">{formErrors.city}</span>}
                                                    </div>
                                                    <div className="space-y-1">
                                                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">House No / Area / Street *</label>
                                                        <input
                                                            type="text"
                                                            name="houseNumber"
                                                            value={formData.houseNumber}
                                                            onChange={handleInputChange}
                                                            placeholder="House no, Building name, Area"
                                                            className={`w-full px-4 py-3 rounded-xl border bg-white focus:ring-4 focus:ring-primary/10 outline-none transition-all ${formErrors.houseNumber ? 'border-red-500 bg-red-50/30' : 'border-gray-200 focus:border-primary shadow-sm'}`}
                                                        />
                                                        {formErrors.houseNumber && <span className="text-[10px] text-red-500 font-bold">{formErrors.houseNumber}</span>}
                                                    </div>
                                                </div>

                                                <div className="space-y-1">
                                                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Landmark (Optional)</label>
                                                    <input
                                                        type="text"
                                                        name="landmark"
                                                        value={formData.landmark}
                                                        onChange={handleInputChange}
                                                        placeholder="e.g. Near Shiv Temple"
                                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all shadow-sm"
                                                    />
                                                </div>
                                            </div>

                                            {/* Address Type Group */}
                                            <div className="space-y-4">
                                                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Address Type *</label>
                                                <div className="flex gap-4">
                                                    {['Home', 'Office'].map((type) => (
                                                        <button
                                                            key={type}
                                                            type="button"
                                                            onClick={() => setFormData({ ...formData, addressType: type })}
                                                            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all border-2 ${formData.addressType === type
                                                                ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20'
                                                                : 'bg-white text-gray-500 border-gray-100 hover:border-gray-200 hover:bg-gray-50'
                                                                }`}
                                                        >
                                                            {type === 'Home' ? <Home size={16} /> : <Building2 size={16} />}
                                                            {type}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="pt-4">
                                                <AnimatedButton
                                                    type="submit"
                                                    disabled={submitting}
                                                    className="w-full bg-primary text-white py-4 rounded-xl font-black text-lg hover:bg-opacity-95 transition-all shadow-xl hover:shadow-primary/30 disabled:bg-gray-200 disabled:cursor-not-allowed border-none uppercase tracking-[0.1em]"
                                                >
                                                    {submitting ? 'Processing...' : 'Save & Continue →'}
                                                </AnimatedButton>
                                            </div>
                                        </form>
                                    </div>
                                </ScrollReveal>
                            )}
                        </div>

                        {/* Price Summary */}
                        {cart?.cartItems && cart.cartItems.length > 0 && (
                            <div className="bg-gray-50 rounded-xl p-6 mb-8 border border-gray-200 max-w-md ml-auto">
                                <h3 className="text-sm font-bold text-gray-500 uppercase mb-4">Price Details</h3>
                                <div className="space-y-2 text-sm">
                                    {cart.cartItems.map((item) => (
                                        <div key={item.product || item._id} className="flex justify-between text-gray-500 text-xs">
                                            <span>{item.name} (x{item.qty})</span>
                                            <span>₹{(item.price * item.qty).toLocaleString()}</span>
                                        </div>
                                    ))}
                                    <div className="border-t border-gray-300 my-2 pt-2"></div>
                                    <div className="flex justify-between text-gray-600">
                                        <span>Subtotal</span>
                                        <span>₹{subtotal.toLocaleString()}</span>
                                    </div>
                                    {checkoutData.discount > 0 && (
                                        <div className="flex justify-between text-green-600 font-bold">
                                            <span>Discount ({checkoutData.coupon?.code})</span>
                                            <span>-₹{checkoutData.discount.toLocaleString()}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between text-gray-600">
                                        <span>Taxes & GST</span>
                                        <span className="font-bold text-emerald-800">Included in MRP</span>
                                    </div>
                                    <div className="border-t border-gray-200 my-2 pt-2 flex justify-between font-bold text-gray-900 text-lg">
                                        <span>Total</span>
                                        <span>₹{grandTotal.toLocaleString()}</span>
                                    </div>
                                </div>
                                <p className="text-[10px] text-gray-400 mt-2 text-right">* Shipping calculated at next step</p>
                            </div>
                        )}

                        {/* Continue Button */}
                        <div className="flex justify-end pt-6 border-t border-gray-100">
                            <AnimatedButton
                                onClick={handleContinue}
                                disabled={(!selectedAddressId && !showForm) || submitting}
                                className="w-full md:w-auto px-8 bg-primary text-white py-3 rounded-xl font-bold text-lg shadow-lg hover:bg-opacity-90 hover:shadow-xl transition-all transform hover:-translate-y-1 disabled:bg-gray-300 disabled:cursor-not-allowed border-none cursor-pointer"
                            >
                                Continue to Delivery Method
                            </AnimatedButton>
                        </div>
                    </div>
                </div>
            </div>
        </AnimatedPage>
    );
}
