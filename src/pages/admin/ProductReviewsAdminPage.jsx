import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
    ArrowLeft,
    Star,
    Plus,
    Trash2,
    CheckCircle2,
    MessageSquare,
    Flame,
    MapPin,
    Calendar,
    Save,
    Search,
    Upload,
    Image as ImageIcon,
    X,
} from 'lucide-react';
import api, { getImageUrl } from '../../utils/api';
import { compressImage } from '../../utils/imageCompression';
import { useToast } from '../../context/ToastContext';

const ProductReviewsAdminPage = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const { addToast } = useToast() || {};

    const [products, setProducts] = useState([]);
    const [selectedProductId, setSelectedProductId] = useState(searchParams.get('productId') || '');
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // Add Dummy / Curated Review Form State
    const [reviewerName, setReviewerName] = useState('');
    const [reviewerLocation, setReviewerLocation] = useState('');
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');
    const [reviewDate, setReviewDate] = useState(() => new Date().toISOString().split('T')[0]);
    const [isVerified, setIsVerified] = useState(true);
    const [reviewImages, setReviewImages] = useState([]);
    const [imageUrlInput, setImageUrlInput] = useState('');
    const [uploadingImages, setUploadingImages] = useState(false);
    const [submittingReview, setSubmittingReview] = useState(false);

    // Inline Monthly Sold Count editor state
    const [monthlySoldInput, setMonthlySoldInput] = useState(0);
    const [savingMonthlySold, setSavingMonthlySold] = useState(false);

    const clearStorefrontProductCache = () => {
        try {
            localStorage.removeItem('hridved_cached_shop_products');
            localStorage.removeItem('hridved_cached_bestsellers');
        } catch {
            // ignore storage errors
        }
    };

    const fetchProductsReviews = async (preferredId) => {
        try {
            setLoading(true);
            const { data } = await api.get(`/products/admin/reviews?t=${Date.now()}`);
            const list = Array.isArray(data?.products) ? data.products : [];
            setProducts(list);

            const targetId = preferredId || selectedProductId || searchParams.get('productId') || list[0]?._id || '';
            if (targetId && list.some((p) => p._id === targetId)) {
                setSelectedProductId(targetId);
            } else if (list[0]) {
                setSelectedProductId(list[0]._id);
            }
        } catch (err) {
            console.error('Failed to fetch reviews for admin:', err);
            addToast?.('Failed to load products & reviews', 'error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProductsReviews();
    }, []);

    const selectedProduct = products.find((p) => p._id === selectedProductId) || null;

    useEffect(() => {
        if (selectedProduct) {
            setMonthlySoldInput(selectedProduct.monthlySoldCount || 0);
        }
    }, [selectedProductId, selectedProduct?.monthlySoldCount]);

    const handleSelectProduct = (prodId) => {
        setSelectedProductId(prodId);
        setSearchParams({ productId: prodId });
    };

    const handleSaveMonthlySold = async (e) => {
        e.preventDefault();
        if (!selectedProduct) return;
        try {
            setSavingMonthlySold(true);
            const cleanCount = Math.max(0, Number(monthlySoldInput) || 0);
            await api.put(`/products/${selectedProduct._id}`, {
                monthlySoldCount: cleanCount,
            });
            setProducts((prev) =>
                prev.map((p) => (p._id === selectedProduct._id ? { ...p, monthlySoldCount: cleanCount } : p))
            );
            clearStorefrontProductCache();
            addToast?.(`Updated "Sold This Month" to ${cleanCount}+`, 'success');
        } catch (err) {
            addToast?.(err.response?.data?.message || 'Failed to update monthly sales count', 'error');
        } finally {
            setSavingMonthlySold(false);
        }
    };

    const handleUploadReviewImages = async (e) => {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;

        const remainingSlots = Math.max(0, 5 - reviewImages.length);
        const selectedFiles = files.slice(0, remainingSlots);
        if (selectedFiles.length === 0) {
            addToast?.('Maximum 5 review photos allowed per review', 'error');
            return;
        }

        try {
            setUploadingImages(true);
            const formData = new FormData();
            for (const file of selectedFiles) {
                const compressed = await compressImage(file, { quality: 0.72, maxWidth: 1000 });
                formData.append('images', compressed);
            }
            const { data } = await api.post('/upload/multiple', formData);
            const uploadedUrls = Array.isArray(data) ? data : [data];
            setReviewImages((prev) => [...prev, ...uploadedUrls.filter(Boolean)].slice(0, 5));
            addToast?.('Review photo(s) uploaded!', 'success');
        } catch (err) {
            console.error('Review image upload failed:', err);
            addToast?.('Failed to upload review photo', 'error');
        } finally {
            setUploadingImages(false);
            e.target.value = '';
        }
    };

    const handleAddImageUrl = () => {
        const trimmed = imageUrlInput.trim();
        if (!trimmed) return;
        setReviewImages((prev) => [...prev, trimmed].slice(0, 5));
        setImageUrlInput('');
    };

    const handleAddReview = async (e) => {
        e.preventDefault();
        if (!selectedProduct) return;
        if (!reviewerName.trim() || !comment.trim()) {
            addToast?.('Please enter customer name and review comment', 'error');
            return;
        }

        try {
            setSubmittingReview(true);
            const { data } = await api.post(`/products/${selectedProduct._id}/reviews/admin`, {
                name: reviewerName.trim(),
                location: reviewerLocation.trim(),
                rating: Number(rating) || 5,
                comment: comment.trim(),
                reviewDate,
                isVerified,
                images: reviewImages,
            });

            setProducts((prev) =>
                prev.map((p) =>
                    p._id === selectedProduct._id
                        ? { ...p, reviews: data.reviews, rating: data.rating, numReviews: data.numReviews }
                        : p
                )
            );
            clearStorefrontProductCache();
            setReviewerName('');
            setReviewerLocation('');
            setRating(5);
            setComment('');
            setReviewImages([]);
            setImageUrlInput('');
            addToast?.('Customer review added to product!', 'success');
        } catch (err) {
            addToast?.(err.response?.data?.message || 'Failed to add review', 'error');
        } finally {
            setSubmittingReview(false);
        }
    };

    const handleDeleteReview = async (reviewId) => {
        if (!selectedProduct) return;
        if (!window.confirm('Delete this review from product?')) return;

        try {
            const { data } = await api.delete(`/products/${selectedProduct._id}/reviews/${reviewId}`);
            setProducts((prev) =>
                prev.map((p) =>
                    p._id === selectedProduct._id
                        ? { ...p, reviews: data.reviews, rating: data.rating, numReviews: data.numReviews }
                        : p
                )
            );
            clearStorefrontProductCache();
            addToast?.('Review deleted', 'success');
        } catch (err) {
            addToast?.(err.response?.data?.message || 'Failed to delete review', 'error');
        }
    };

    const filteredProducts = products.filter((p) =>
        p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.category?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const sortedReviews = selectedProduct?.reviews
        ? [...selectedProduct.reviews].sort(
            (a, b) => new Date(b.reviewDate || b.createdAt || 0) - new Date(a.reviewDate || a.createdAt || 0)
        )
        : [];

    if (loading) {
        return <div className="text-center py-20 text-gray-500 font-bold">Loading Product Reviews Manager...</div>;
    }

    return (
        <div className="container mx-auto px-4 py-8 max-w-7xl">
            <Link
                to="/admin"
                className="inline-flex items-center gap-2 text-gray-600 hover:text-primary mb-5 transition-colors text-xs font-bold uppercase tracking-wider"
            >
                <ArrowLeft size={16} /> Back to Dashboard
            </Link>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-serif font-bold text-primary flex items-center gap-2.5">
                        <Star className="text-secondary fill-current" size={26} />
                        <span>Product Reviews &amp; Monthly Sales Manager</span>
                    </h1>
                    <p className="text-xs text-gray-500 mt-1">
                        Add custom / dummy customer reviews, manage existing reviews, and set &ldquo;Sold This Month&rdquo; counts for any product.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left Sidebar: Product Selector List */}
                <div className="lg:col-span-4 bg-white rounded-2xl shadow-sm border border-gray-100 p-4 h-fit">
                    <div className="relative mb-3">
                        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search products..."
                            className="w-full pl-9 pr-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:border-primary"
                        />
                    </div>

                    <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
                        {filteredProducts.map((prod) => {
                            const isSelected = prod._id === selectedProductId;
                            return (
                                <button
                                    key={prod._id}
                                    type="button"
                                    onClick={() => handleSelectProduct(prod._id)}
                                    className={`w-full text-left p-3 rounded-xl border transition-all flex items-center gap-3 cursor-pointer ${
                                        isSelected
                                            ? 'bg-primary/5 border-primary shadow-xs'
                                            : 'bg-gray-50/60 border-gray-100 hover:bg-gray-100/80'
                                    }`}
                                >
                                    <img
                                        src={getImageUrl(prod.image)}
                                        alt={prod.name}
                                        className="w-11 h-11 rounded-lg object-cover border border-gray-200 shrink-0 bg-white"
                                    />
                                    <div className="min-w-0 flex-1">
                                        <p className="text-xs font-bold text-gray-900 truncate">{prod.name}</p>
                                        <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] text-gray-500">
                                            <span className="inline-flex items-center gap-0.5 text-amber-600 font-bold">
                                                <Star size={11} className="fill-current" />
                                                {Number(prod.rating || 0).toFixed(1)}
                                            </span>
                                            <span>({prod.numReviews || 0} reviews)</span>
                                            {prod.monthlySoldCount > 0 && (
                                                <span className="text-emerald-700 font-bold">
                                                    • {prod.monthlySoldCount}+/mo
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Right Column: Selected Product Actions + Reviews List */}
                <div className="lg:col-span-8 space-y-6">
                    {selectedProduct ? (
                        <>
                            {/* Product Header + Sold This Month Quick Editor */}
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div className="flex items-center gap-3.5 min-w-0">
                                    <img
                                        src={getImageUrl(selectedProduct.image)}
                                        alt={selectedProduct.name}
                                        className="w-14 h-14 rounded-xl object-cover border border-gray-200 shrink-0"
                                    />
                                    <div className="min-w-0">
                                        <h2 className="font-bold text-base text-gray-900 truncate">{selectedProduct.name}</h2>
                                        <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-gray-600">
                                            <span className="inline-flex items-center gap-1 font-bold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                                                <Star size={12} className="fill-current text-amber-500" />
                                                {Number(selectedProduct.rating || 0).toFixed(1)} ({selectedProduct.numReviews || 0} Reviews)
                                            </span>
                                            <Link
                                                to={`/product/${selectedProduct._id}`}
                                                target="_blank"
                                                className="text-primary font-bold hover:underline"
                                            >
                                                View Live Page →
                                            </Link>
                                        </div>
                                    </div>
                                </div>

                                {/* Monthly Sold Quick Form */}
                                <form onSubmit={handleSaveMonthlySold} className="flex items-end gap-2 bg-emerald-50/70 border border-emerald-200/80 p-3 rounded-xl shrink-0">
                                    <div>
                                        <label className="flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-emerald-900 mb-1">
                                            <Flame size={12} className="text-orange-500" /> Sold This Month
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={monthlySoldInput}
                                            onChange={(e) => setMonthlySoldInput(e.target.value)}
                                            className="w-28 px-2.5 py-1.5 text-sm font-bold text-gray-900 bg-white border border-emerald-200 rounded-lg focus:outline-none focus:border-primary"
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={savingMonthlySold}
                                        className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                                    >
                                        <Save size={13} />
                                        <span>{savingMonthlySold ? 'Saving...' : 'Save'}</span>
                                    </button>
                                </form>
                            </div>

                            {/* Add New Dummy / Curated Review Form */}
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 sm:p-6">
                                <h3 className="text-base font-bold text-primary flex items-center gap-2 mb-4">
                                    <Plus size={18} className="text-secondary" />
                                    <span>Add Customer Review to &ldquo;{selectedProduct.name}&rdquo;</span>
                                </h3>

                                <form onSubmit={handleAddReview} className="space-y-4">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                                                Customer Name *
                                            </label>
                                            <input
                                                type="text"
                                                required
                                                value={reviewerName}
                                                onChange={(e) => setReviewerName(e.target.value)}
                                                placeholder="e.g. Sneha Patel"
                                                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-primary"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                                                City / Location (Optional)
                                            </label>
                                            <input
                                                type="text"
                                                value={reviewerLocation}
                                                onChange={(e) => setReviewerLocation(e.target.value)}
                                                placeholder="e.g. Ahmedabad, Gujarat"
                                                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-primary"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                                        <div>
                                            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                                                Star Rating *
                                            </label>
                                            <div className="flex items-center gap-1.5">
                                                {[1, 2, 3, 4, 5].map((starVal) => (
                                                    <button
                                                        key={starVal}
                                                        type="button"
                                                        onClick={() => setRating(starVal)}
                                                        className={`p-1.5 rounded-lg border transition cursor-pointer ${
                                                            rating >= starVal
                                                                ? 'bg-amber-50 border-amber-200 text-amber-500'
                                                                : 'bg-gray-50 border-gray-200 text-gray-300'
                                                        }`}
                                                    >
                                                        <Star size={20} className={rating >= starVal ? 'fill-current' : ''} />
                                                    </button>
                                                ))}
                                                <span className="ml-2 text-xs font-bold text-gray-600">{rating} / 5</span>
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                                                Review Date
                                            </label>
                                            <input
                                                type="date"
                                                value={reviewDate}
                                                onChange={(e) => setReviewDate(e.target.value)}
                                                className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-primary"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                                            Review Comment *
                                        </label>
                                        <textarea
                                            required
                                            rows="3"
                                            value={comment}
                                            onChange={(e) => setComment(e.target.value)}
                                            placeholder="Write authentic customer feedback about taste, results, delivery, or packaging..."
                                            className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-primary"
                                        />
                                    </div>

                                    {/* Review Photos Uploader */}
                                    <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200/80 space-y-3">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <label className="text-xs font-bold uppercase tracking-wider text-gray-700 flex items-center gap-1.5">
                                                <ImageIcon size={14} className="text-primary" />
                                                <span>Review Photos (Optional, Max 5)</span>
                                            </label>
                                            <div>
                                                <input
                                                    type="file"
                                                    id="admin-review-images-upload"
                                                    accept="image/*"
                                                    multiple
                                                    className="hidden"
                                                    onChange={handleUploadReviewImages}
                                                />
                                                <label
                                                    htmlFor="admin-review-images-upload"
                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-gray-100 border border-gray-300 rounded-lg text-xs font-bold text-gray-700 cursor-pointer shadow-2xs"
                                                >
                                                    <Upload size={13} />
                                                    <span>{uploadingImages ? 'Uploading...' : 'Upload Photo(s)'}</span>
                                                </label>
                                            </div>
                                        </div>

                                        <div className="flex gap-2">
                                            <input
                                                type="text"
                                                value={imageUrlInput}
                                                onChange={(e) => setImageUrlInput(e.target.value)}
                                                placeholder="Or paste photo URL (https://...) and click Add"
                                                className="flex-1 px-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg focus:outline-none focus:border-primary"
                                            />
                                            <button
                                                type="button"
                                                onClick={handleAddImageUrl}
                                                className="px-3 py-1.5 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg text-xs font-bold cursor-pointer"
                                            >
                                                Add URL
                                            </button>
                                        </div>

                                        {reviewImages.length > 0 && (
                                            <div className="flex flex-wrap gap-2.5 pt-1">
                                                {reviewImages.map((imgUrl, idx) => (
                                                    <div key={idx} className="relative group w-16 h-16 rounded-lg overflow-hidden border border-gray-300 bg-white">
                                                        <img
                                                            src={getImageUrl(imgUrl)}
                                                            alt={`Review upload ${idx + 1}`}
                                                            className="w-full h-full object-cover"
                                                        />
                                                        <button
                                                            type="button"
                                                            onClick={() => setReviewImages((prev) => prev.filter((_, i) => i !== idx))}
                                                            className="absolute top-0.5 right-0.5 w-5 h-5 bg-red-600 text-white rounded-full flex items-center justify-center shadow cursor-pointer"
                                                            title="Remove photo"
                                                        >
                                                            <X size={11} />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                                        <label className="inline-flex items-center gap-2 text-xs font-bold text-gray-700 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={isVerified}
                                                onChange={(e) => setIsVerified(e.target.checked)}
                                                className="w-4 h-4 text-primary rounded border-gray-300"
                                            />
                                            <span>Show &ldquo;Verified Customer&rdquo; Badge</span>
                                        </label>

                                        <button
                                            type="submit"
                                            disabled={submittingReview}
                                            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-primary hover:bg-primary/90 text-white text-xs font-bold uppercase tracking-wider rounded-xl shadow-sm transition cursor-pointer disabled:opacity-50"
                                        >
                                            <Plus size={15} />
                                            <span>{submittingReview ? 'Adding Review...' : 'Add Review'}</span>
                                        </button>
                                    </div>
                                </form>
                            </div>

                            {/* Existing Reviews List */}
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 sm:p-6">
                                <h3 className="text-base font-bold text-gray-900 flex items-center gap-2 mb-4">
                                    <MessageSquare size={18} className="text-primary" />
                                    <span>All Reviews ({sortedReviews.length})</span>
                                </h3>

                                {sortedReviews.length === 0 ? (
                                    <div className="text-center py-8 bg-gray-50 rounded-xl border border-dashed border-gray-200 text-xs text-gray-500">
                                        No reviews for this product yet. Add one using the form above.
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {sortedReviews.map((rev) => {
                                            const displayDate = rev.reviewDate || rev.createdAt;
                                            return (
                                                <div
                                                    key={rev._id}
                                                    className="p-4 rounded-xl bg-[#FDFBF7] border border-accent/30 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                                                >
                                                    <div className="space-y-1.5 flex-1">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <span className="font-bold text-sm text-gray-900">{rev.name}</span>
                                                            {rev.isVerified !== false && (
                                                                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                                                                    <CheckCircle2 size={10} /> Verified
                                                                </span>
                                                            )}
                                                            {rev.isAdminAdded && (
                                                                <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-200">
                                                                    Admin Added
                                                                </span>
                                                            )}
                                                            <div className="flex items-center gap-0.5 text-amber-500 ml-1">
                                                                {[...Array(5)].map((_, i) => (
                                                                    <Star key={i} size={12} fill={i < (rev.rating || 5) ? 'currentColor' : 'none'} />
                                                                ))}
                                                            </div>
                                                        </div>

                                                        <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">{rev.comment}</p>

                                                        {Array.isArray(rev.images) && rev.images.length > 0 && (
                                                            <div className="flex flex-wrap gap-2 pt-1.5">
                                                                {rev.images.map((imgUrl, idx) => (
                                                                    <img
                                                                        key={idx}
                                                                        src={getImageUrl(imgUrl)}
                                                                        alt={`Customer photo ${idx + 1}`}
                                                                        className="w-14 h-14 rounded-lg object-cover border border-gray-200 bg-white"
                                                                    />
                                                                ))}
                                                            </div>
                                                        )}

                                                        <div className="flex flex-wrap items-center gap-3 text-[11px] text-gray-400">
                                                            {rev.location && (
                                                                <span className="inline-flex items-center gap-1">
                                                                    <MapPin size={11} /> {rev.location}
                                                                </span>
                                                            )}
                                                            {displayDate && (
                                                                <span className="inline-flex items-center gap-1">
                                                                    <Calendar size={11} />
                                                                    {new Date(displayDate).toLocaleDateString('en-IN', {
                                                                        day: 'numeric',
                                                                        month: 'short',
                                                                        year: 'numeric',
                                                                    })}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        onClick={() => handleDeleteReview(rev._id)}
                                                        className="self-end sm:self-start p-2 text-red-500 hover:bg-red-50 rounded-lg border border-transparent hover:border-red-200 transition cursor-pointer shrink-0"
                                                        title="Delete Review"
                                                    >
                                                        <Trash2 size={15} />
                                                    </button>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        </>
                    ) : (
                        <div className="bg-white rounded-2xl p-8 text-center text-gray-500 text-sm">
                            Select a product on the left to manage its reviews and monthly sales.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProductReviewsAdminPage;
