import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Save, Upload } from 'lucide-react';
import api, { getImageUrl } from '../../utils/api';
import { compressImage } from '../../utils/imageCompression';
import { SITE_COPY_DEFAULTS, SITE_EDITOR_GROUPS, SITE_COPY_SECTION, parseSiteCopy, serializeSiteCopy } from '../../utils/siteCopy';
import { useSiteContent } from '../../context/SiteContentContext';

const WebsiteEditor = () => {
    const { refresh } = useSiteContent();
    const [copy, setCopy] = useState(SITE_COPY_DEFAULTS);
    const [activeGroup, setActiveGroup] = useState(SITE_EDITOR_GROUPS[0].id);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploadingKey, setUploadingKey] = useState('');
    const [message, setMessage] = useState('');

    useEffect(() => {
        const load = async () => {
            try {
                const { data } = await api.get(`/content?t=${Date.now()}`);
                setCopy(parseSiteCopy(data || {}));
            } catch (error) {
                console.error('Failed to load website editor content', error);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    const group = useMemo(
        () => SITE_EDITOR_GROUPS.find((item) => item.id === activeGroup) || SITE_EDITOR_GROUPS[0],
        [activeGroup]
    );

    const updateField = (key, value) => {
        setCopy((prev) => ({ ...prev, [key]: value }));
    };

    const uploadImage = async (key, file) => {
        if (!file) return;
        setUploadingKey(key);
        try {
            const compressedFile = await compressImage(file, { quality: 0.75, maxWidth: 1400 });
            const formData = new FormData();
            formData.append('image', compressedFile);
            const { data } = await api.post('/upload', formData);
            updateField(key, String(data).replace(/\\/g, '/'));
        } catch (error) {
            alert('Image upload failed. Try a smaller image.');
        } finally {
            setUploadingKey('');
        }
    };

    const saveCopy = async (event) => {
        event.preventDefault();
        setSaving(true);
        setMessage('');
        try {
            await api.put(`/content/${SITE_COPY_SECTION}`, serializeSiteCopy(copy));
            await refresh();
            setMessage('Website text and popup saved. Open the store to review.');
        } catch (error) {
            alert(error.response?.data?.message || 'Could not save website content');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="p-8 text-gray-500">Loading website editor...</div>;

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <Link to="/admin" className="mb-2 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-primary">
                        <ArrowLeft size={16} /> Dashboard
                    </Link>
                    <h1 className="text-3xl font-bold text-primary">Website Editor</h1>
                    <p className="mt-1 text-sm text-gray-500">
                        Edit popup, header, homepage, product, cart, footer, WhatsApp, and page text from one place.
                    </p>
                </div>
                <a
                    href="/"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-primary/20 bg-white px-4 py-2 text-sm font-bold text-primary"
                >
                    Preview website <ExternalLink size={14} />
                </a>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
                {[
                    { to: '/admin/homepage', label: 'Homepage banners, doctor, trust wall & stores' },
                    { to: '/admin/productlist', label: 'Products, description images & From the Brand' },
                    { to: '/admin/shoppage', label: 'Shop page' },
                    { to: '/admin/about', label: 'About page' },
                    { to: '/admin/bloglist', label: 'Blog posts' },
                    { to: '/admin/categorylist', label: 'Categories' },
                    { to: '/admin/promocodelist', label: 'Promo codes' },
                    { to: '/admin/shipping', label: 'Shipping text & charges' },
                ].map((item) => (
                    <Link
                        key={item.to}
                        to={item.to}
                        className="rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 hover:border-primary hover:text-primary"
                    >
                        {item.label}
                    </Link>
                ))}
            </div>

            <div className="flex flex-wrap gap-2">
                {SITE_EDITOR_GROUPS.map((item) => (
                    <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveGroup(item.id)}
                        className={`rounded-full px-4 py-2 text-sm font-bold ${
                            activeGroup === item.id ? 'bg-primary text-white' : 'bg-white text-gray-600 border border-gray-200'
                        }`}
                    >
                        {item.title}
                    </button>
                ))}
            </div>

            <form onSubmit={saveCopy} className="rounded-3xl border border-gray-200 bg-white p-5 sm:p-6 shadow-sm">
                <div className="mb-5 border-b border-gray-100 pb-4">
                    <h2 className="text-xl font-bold text-gray-900">{group.title}</h2>
                    <p className="text-sm text-gray-500">{group.description}</p>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {group.fields.map((field) => (
                        <label key={field.key} className={`block ${field.type === 'textarea' ? 'md:col-span-2' : ''}`}>
                            <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-gray-500">{field.label}</span>
                            {field.type === 'toggle' ? (
                                <button
                                    type="button"
                                    onClick={() => updateField(field.key, copy[field.key] === 'false' ? 'true' : 'false')}
                                    className={`rounded-full px-4 py-2 text-sm font-bold ${
                                        copy[field.key] !== 'false' ? 'bg-emerald-600 text-white' : 'bg-gray-200 text-gray-700'
                                    }`}
                                >
                                    {copy[field.key] !== 'false' ? 'Enabled' : 'Disabled'}
                                </button>
                            ) : field.type === 'textarea' ? (
                                <textarea
                                    value={copy[field.key] || ''}
                                    onChange={(e) => updateField(field.key, e.target.value)}
                                    rows={4}
                                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-primary"
                                />
                            ) : (
                                <input
                                    type="text"
                                    value={copy[field.key] || ''}
                                    onChange={(e) => updateField(field.key, e.target.value)}
                                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-primary"
                                />
                            )}
                            {field.type === 'image' && (
                                <div className="mt-2 flex items-center gap-3">
                                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs font-bold">
                                        <Upload size={14} />
                                        {uploadingKey === field.key ? 'Uploading...' : 'Upload image'}
                                        <input
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={(e) => uploadImage(field.key, e.target.files?.[0])}
                                        />
                                    </label>
                                    {copy[field.key] && (
                                        <img src={getImageUrl(copy[field.key])} alt="" className="h-16 w-16 rounded-lg border object-contain bg-white" />
                                    )}
                                </div>
                            )}
                        </label>
                    ))}
                </div>

                {message && <p className="mt-4 text-sm font-semibold text-emerald-700">{message}</p>}

                <button
                    type="submit"
                    disabled={saving}
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white disabled:opacity-60"
                >
                    <Save size={16} />
                    {saving ? 'Saving...' : 'Save website changes'}
                </button>
            </form>
        </div>
    );
};

export default WebsiteEditor;
