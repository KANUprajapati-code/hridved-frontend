import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Edit2, Trash2, Plus, ArrowLeft, ArrowUp, ArrowDown, Save, CheckCircle2 } from 'lucide-react';
import api from '../../utils/api';
import { useToast } from '../../context/ToastContext';

const ProductListPage = () => {
    const [products, setProducts] = useState([]);
    const [orderMap, setOrderMap] = useState({});
    const [loading, setLoading] = useState(true);
    const [savingOrder, setSavingOrder] = useState(false);
    const [orderSaved, setOrderSaved] = useState(false);
    const [error, setError] = useState(null);
    const navigate = useNavigate();
    const { addToast } = useToast() || {};

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const { data } = await api.get(`/products?pageSize=100&noCache=true&t=${Date.now()}`);
            const list = Array.isArray(data?.products) ? data.products : [];
            setProducts(list);

            const initialMap = {};
            list.forEach((p, idx) => {
                initialMap[p._id] = p.displayOrder && p.displayOrder < 999 ? p.displayOrder : idx + 1;
            });
            setOrderMap(initialMap);
        } catch (err) {
            setError('Error fetching products');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    const handleOrderInputChange = (productId, val) => {
        const clean = val === '' ? '' : Math.max(1, parseInt(val, 10) || 1);
        setOrderMap((prev) => ({ ...prev, [productId]: clean }));
        setOrderSaved(false);
    };

    const moveProduct = (index, direction) => {
        const targetIndex = index + direction;
        if (targetIndex < 0 || targetIndex >= products.length) return;

        const updated = [...products];
        const [moved] = updated.splice(index, 1);
        updated.splice(targetIndex, 0, moved);

        const nextMap = {};
        updated.forEach((p, idx) => {
            nextMap[p._id] = idx + 1;
        });
        setProducts(updated);
        setOrderMap(nextMap);
        setOrderSaved(false);
    };

    const saveOrderHandler = async () => {
        try {
            setSavingOrder(true);
            const orders = products.map((p, idx) => ({
                id: p._id,
                displayOrder: Number(orderMap[p._id]) || idx + 1,
            }));

            await api.put('/products/reorder', { orders });

            // Clear storefront product caches so website immediately shows new order
            try {
                localStorage.removeItem('hridved_cached_shop_products');
                localStorage.removeItem('hridved_cached_bestsellers');
            } catch {}

            setOrderSaved(true);
            if (addToast) addToast('Product display order saved! Website updated.', 'success');
            await fetchProducts();
        } catch (err) {
            console.error('Failed to save product order:', err);
            alert(err.response?.data?.message || 'Failed to save display order');
        } finally {
            setSavingOrder(false);
        }
    };

    const deleteHandler = async (id) => {
        if (window.confirm('Are you sure?')) {
            try {
                await api.delete(`/products/${id}`);
                fetchProducts();
            } catch (err) {
                alert('Error deleting product');
            }
        }
    };

    const createProductHandler = async () => {
        try {
            const { data } = await api.post('/products');
            navigate(`/admin/product/${data._id}/edit`);
        } catch (err) {
            alert('Error creating product');
        }
    };

    if (loading) return <div className="text-center py-20">Loading...</div>;

    return (
        <div className="container mx-auto px-4 py-8 max-w-7xl">
            <Link to="/admin" className="flex items-center gap-2 text-gray-600 hover:text-primary mb-6 transition-colors text-xs font-bold uppercase tracking-wider">
                <ArrowLeft size={16} /> Back to Dashboard
            </Link>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-3xl font-serif font-bold text-primary">Products ({products.length})</h1>
                    <p className="text-xs text-gray-500 mt-1">
                        Set Position <strong>#1, #2, #3...</strong> or use ↑ ↓ arrows, then click <strong>Save Display Order</strong> to arrange products on Shop &amp; Home pages.
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                    <button
                        onClick={saveOrderHandler}
                        disabled={savingOrder}
                        className="bg-emerald-700 hover:bg-emerald-800 text-white py-2.5 px-4 rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-sm cursor-pointer disabled:opacity-50"
                    >
                        {orderSaved ? <CheckCircle2 size={16} /> : <Save size={16} />}
                        <span>{savingOrder ? 'Saving...' : orderSaved ? 'Order Saved!' : 'Save Display Order'}</span>
                    </button>
                    <button
                        onClick={createProductHandler}
                        className="bg-primary text-white py-2.5 px-4 rounded-xl text-xs font-bold hover:bg-opacity-90 transition flex items-center gap-2 cursor-pointer"
                    >
                        <Plus size={16} /> Create Product
                    </button>
                </div>
            </div>

            {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>}

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-x-auto">
                <table className="min-w-full text-left">
                    <thead className="bg-gray-50 border-b text-xs uppercase text-gray-500">
                        <tr>
                            <th className="py-3.5 px-4 font-bold">Order #</th>
                            <th className="py-3.5 px-4 font-bold">Product</th>
                            <th className="py-3.5 px-4 font-bold">Price</th>
                            <th className="py-3.5 px-4 font-bold">MRP</th>
                            <th className="py-3.5 px-4 font-bold">Category</th>
                            <th className="py-3.5 px-4 font-bold">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {products.map((product, index) => (
                            <tr key={product._id} className="hover:bg-gray-50/80 transition">
                                <td className="py-3 px-4">
                                    <div className="flex items-center gap-1.5">
                                        <input
                                            type="number"
                                            min="1"
                                            value={orderMap[product._id] ?? index + 1}
                                            onChange={(e) => handleOrderInputChange(product._id, e.target.value)}
                                            aria-label={`Display order for ${product.name}`}
                                            className="w-16 px-2 py-1.5 border border-gray-300 rounded-lg text-center text-sm font-black text-primary focus:outline-none focus:border-primary"
                                        />
                                        <div className="flex flex-col gap-0.5">
                                            <button
                                                type="button"
                                                onClick={() => moveProduct(index, -1)}
                                                disabled={index === 0}
                                                className="p-0.5 rounded bg-gray-100 hover:bg-primary hover:text-white text-gray-600 disabled:opacity-30 cursor-pointer"
                                                title="Move Up"
                                            >
                                                <ArrowUp size={12} />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => moveProduct(index, 1)}
                                                disabled={index === products.length - 1}
                                                className="p-0.5 rounded bg-gray-100 hover:bg-primary hover:text-white text-gray-600 disabled:opacity-30 cursor-pointer"
                                                title="Move Down"
                                            >
                                                <ArrowDown size={12} />
                                            </button>
                                        </div>
                                    </div>
                                </td>
                                <td className="py-3 px-4 text-sm">
                                    <div className="flex items-center gap-3">
                                        {product.image && (
                                            <img src={product.image} alt={product.name} className="w-10 h-10 object-contain rounded-lg bg-stone-50 border border-stone-200 shrink-0" />
                                        )}
                                        <div>
                                            <Link to={`/admin/product/${product._id}/edit`} className="text-gray-900 hover:text-primary font-bold hover:underline block leading-snug">
                                                {product.name}
                                            </Link>
                                            <span className="text-[11px] text-gray-400 font-mono">{product.sku || 'No SKU'}</span>
                                        </div>
                                    </div>
                                </td>
                                <td className="py-3 px-4 text-sm font-bold text-primary">₹{product.price}</td>
                                <td className="py-3 px-4 text-sm text-gray-400 line-through">₹{product.mrp || 0}</td>
                                <td className="py-3 px-4 text-sm">
                                    <span className="inline-block px-2 py-0.5 bg-gray-100 text-gray-700 rounded-md text-xs font-medium">
                                        {product.category}
                                    </span>
                                </td>
                                <td className="py-3 px-4 text-sm">
                                    <div className="flex items-center gap-2">
                                        <Link
                                            to={`/admin/product/${product._id}/edit`}
                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-xs font-bold transition shadow-xs cursor-pointer"
                                            title="Edit product formulation and variations"
                                        >
                                            <Edit2 size={14} />
                                            <span>Edit</span>
                                        </Link>
                                        <button
                                            onClick={() => deleteHandler(product._id)}
                                            className="p-1.5 text-gray-400 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                                            title="Delete product"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ProductListPage;
