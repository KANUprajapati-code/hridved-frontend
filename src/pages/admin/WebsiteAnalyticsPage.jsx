import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, ShoppingCart, CreditCard, Users, RefreshCw, TrendingUp, Globe, Clock } from 'lucide-react';
import api from '../../utils/api';

const fmt = (value) => Number(value || 0).toLocaleString('en-IN');

const formatSourceLabel = (source) => {
    const s = String(source || 'direct').toLowerCase();
    if (s === 'an') return 'Meta Audience Network (Ads)';
    if (s === 'ig') return 'Instagram (Meta Ads)';
    if (s === 'fb' || s === 'facebook') return 'Facebook (Meta Ads)';
    if (s === 'meta') return 'Meta Ads';
    if (s === 'direct' || !s) return 'Direct / Organic';
    return source;
};

const formatEventLabel = (type) => {
    const map = {
        add_to_cart: { label: 'Add to Cart', cls: 'bg-amber-100 text-amber-800' },
        begin_checkout: { label: 'Started Checkout', cls: 'bg-blue-100 text-blue-800' },
        add_shipping_info: { label: 'Shipping Step', cls: 'bg-indigo-100 text-indigo-800' },
        add_payment_info: { label: 'Payment Step', cls: 'bg-purple-100 text-purple-800' },
        order_created: { label: 'Order Created', cls: 'bg-emerald-100 text-emerald-800' },
        purchase: { label: 'Purchased', cls: 'bg-green-100 text-green-800' },
    };
    return map[type] || { label: type, cls: 'bg-gray-100 text-gray-700' };
};

export default function WebsiteAnalyticsPage() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const load = () => {
        setLoading(true);
        api.get('/website-events/admin/summary?days=30')
            .then(({ data: result }) => {
                setData(result);
                setError('');
            })
            .catch((e) => setError(e.response?.data?.message || 'Analytics could not be loaded.'))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        load();
    }, []);

    const cards = data
        ? [
              ['Unique Visitors', data.uniqueSessions, Users],
              ['Product Views', data.productViews, Eye],
              ['Add to Cart', data.addToCart, ShoppingCart],
              ['Checkout Started', data.checkoutStarted, CreditCard],
              ['Orders Created', data.ordersCreated, CreditCard],
              ['Visit to Order Rate', `${data.conversionRate}%`, RefreshCw],
          ]
        : [];

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-emerald-800">Growth & Meta Ads Funnel</p>
                    <h1 className="mt-1 text-2xl font-bold text-gray-900">Website Funnel & Traffic</h1>
                    <p className="mt-1 text-sm text-gray-500">Last 30 days & Today · Real-time visits, Meta Ads sources, Add to Cart & Checkout events.</p>
                </div>
                <div className="flex items-center gap-2">
                    <Link to="/admin/marketing" className="rounded-lg bg-primary text-white px-4 py-2 text-sm font-semibold hover:bg-primary/90">
                        View Audience Leads
                    </Link>
                    <button onClick={load} disabled={loading} className="rounded-lg border bg-white px-4 py-2 text-sm font-medium hover:bg-gray-50 cursor-pointer">
                        {loading ? 'Refreshing…' : 'Refresh'}
                    </button>
                </div>
            </div>

            {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            {!data && !error && <p className="text-sm text-gray-500">Loading website funnel…</p>}

            {data && (
                <>
                    {/* Today Highlight Bar */}
                    {data.today && (
                        <div className="rounded-2xl bg-gradient-to-r from-primary to-emerald-900 text-white p-5 shadow-sm">
                            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-secondary mb-3">
                                <TrendingUp size={15} /> Today&apos;s Live Activity
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                                <div>
                                    <p className="text-xs text-white/70">Visitors Today</p>
                                    <p className="text-2xl font-black">{fmt(data.today.uniqueSessions)}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-white/70">Product Views</p>
                                    <p className="text-2xl font-black">{fmt(data.today.productViews)}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-white/70">Add to Cart Today</p>
                                    <p className="text-2xl font-black text-secondary">{fmt(data.today.addToCart)}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-white/70">Checkout Started</p>
                                    <p className="text-2xl font-black">{fmt(data.today.checkoutStarted)}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-white/70">Orders Created</p>
                                    <p className="text-2xl font-black">{fmt(data.today.ordersCreated)}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* 30-Day Funnel Cards */}
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {cards.map(([label, value, Icon]) => (
                            <article key={label} className="rounded-xl border bg-white p-5 shadow-sm">
                                <div className="flex items-center justify-between text-sm text-gray-500">
                                    <span>{label}</span>
                                    <Icon size={18} className="text-emerald-800" />
                                </div>
                                <p className="mt-3 text-3xl font-bold text-gray-900">{typeof value === 'number' ? fmt(value) : value}</p>
                            </article>
                        ))}
                    </div>

                    {/* Traffic Sources Breakdown (Meta Ads vs Direct) */}
                    {Array.isArray(data.sourceBreakdown) && data.sourceBreakdown.length > 0 && (
                        <div className="rounded-xl border bg-white p-5 shadow-sm">
                            <h2 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
                                <Globe size={18} className="text-primary" /> Traffic & Ad Sources (Last 30 Days)
                            </h2>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-b text-xs uppercase text-gray-400">
                                            <th className="py-2.5 pr-4">Source / Campaign</th>
                                            <th className="py-2.5 px-3">Visits</th>
                                            <th className="py-2.5 px-3">Product Views</th>
                                            <th className="py-2.5 px-3">Add To Cart</th>
                                            <th className="py-2.5 px-3">Checkout Started</th>
                                            <th className="py-2.5 pl-3">Orders</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {data.sourceBreakdown.map((src, i) => (
                                            <tr key={i} className="hover:bg-gray-50">
                                                <td className="py-3 pr-4 font-semibold text-gray-900">{formatSourceLabel(src.source)}</td>
                                                <td className="py-3 px-3">{fmt(src.visits)}</td>
                                                <td className="py-3 px-3">{fmt(src.productViews)}</td>
                                                <td className="py-3 px-3 font-bold text-amber-700">{fmt(src.addToCart)}</td>
                                                <td className="py-3 px-3 font-bold text-blue-700">{fmt(src.checkoutStarted)}</td>
                                                <td className="py-3 pl-3 font-bold text-emerald-700">{fmt(src.purchases)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* Top Products Added to Cart + Recent Cart/Checkout Events */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {Array.isArray(data.topAddedProducts) && data.topAddedProducts.length > 0 && (
                            <div className="rounded-xl border bg-white p-5 shadow-sm">
                                <h2 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <ShoppingCart size={18} className="text-amber-600" /> Most Added Products
                                </h2>
                                <div className="space-y-3">
                                    {data.topAddedProducts.map((p) => (
                                        <div key={p.productId} className="flex items-center justify-between gap-3 p-3 rounded-xl bg-gray-50">
                                            <div className="flex items-center gap-3 min-w-0">
                                                {p.image && <img src={p.image} alt={p.name} className="w-10 h-10 rounded-lg object-contain bg-white border" />}
                                                <div className="min-w-0">
                                                    <p className="text-sm font-bold text-gray-900 truncate">{p.name}</p>
                                                    <p className="text-xs text-gray-500">₹{fmt(p.price)} · {fmt(p.uniqueShoppers)} shoppers</p>
                                                </div>
                                            </div>
                                            <span className="shrink-0 px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                                                {fmt(p.addToCartCount)} Adds
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {Array.isArray(data.recentActivity) && data.recentActivity.length > 0 && (
                            <div className="rounded-xl border bg-white p-5 shadow-sm">
                                <h2 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <Clock size={18} className="text-primary" /> Recent Cart & Checkout Activity
                                </h2>
                                <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                                    {data.recentActivity.map((ev) => {
                                        const badge = formatEventLabel(ev.eventType);
                                        return (
                                            <div key={ev._id} className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-gray-100 text-xs">
                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${badge.cls}`}>
                                                            {badge.label}
                                                        </span>
                                                        <span className="text-gray-500 font-medium">{formatSourceLabel(ev.utmSource)}</span>
                                                    </div>
                                                    <p className="text-gray-800 font-semibold truncate mt-1">
                                                        {ev.productName || ev.path}
                                                    </p>
                                                </div>
                                                <span className="text-[11px] text-gray-400 shrink-0">
                                                    {new Date(ev.createdAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}
