import { useEffect, useState } from 'react';
import { Plus, Save, Trash2, Upload } from 'lucide-react';
import api, { getImageUrl } from '../../utils/api';
import { compressImage } from '../../utils/imageCompression';
import {
    CONSULTATION_SECTION,
    TRUST_WALL_SECTION,
    FROM_BRAND_SECTION,
    LOCAL_STORES_SECTION,
    parseConsultation,
    serializeConsultation,
    parseTrustWall,
    serializeTrustWall,
    parseFromBrand,
    serializeFromBrand,
    parseLocalStores,
    serializeLocalStores,
} from '../../utils/storefrontSections';

const fieldClass = 'w-full border border-gray-200 p-2 rounded-lg text-sm';

const ImageField = ({ label, value, onChange, uploading, onUpload }) => (
    <div className="space-y-2">
        <label className="block text-[10px] font-bold text-gray-400 uppercase">{label}</label>
        <input type="text" value={value || ''} onChange={(e) => onChange(e.target.value)} className={fieldClass} placeholder="Image URL" />
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs font-bold">
            <Upload size={14} />
            {uploading ? 'Uploading...' : 'Upload image'}
            <input type="file" accept="image/*" className="hidden" onChange={(e) => onUpload(e.target.files?.[0])} />
        </label>
        {value && <img src={getImageUrl(value)} alt="" className="h-20 w-20 rounded-lg border object-cover bg-white" />}
    </div>
);

const HomeSectionEditors = () => {
    const [consultation, setConsultation] = useState(parseConsultation());
    const [trustWall, setTrustWall] = useState(parseTrustWall());
    const [fromBrand, setFromBrand] = useState(parseFromBrand());
    const [localStores, setLocalStores] = useState(parseLocalStores());
    const [uploadingKey, setUploadingKey] = useState('');
    const [message, setMessage] = useState('');

    useEffect(() => {
        const load = async () => {
            try {
                const { data } = await api.get(`/content?t=${Date.now()}`);
                setConsultation(parseConsultation(data?.consultation));
                setTrustWall(parseTrustWall(data?.trustWall));
                setFromBrand(parseFromBrand(data?.fromTheBrand));
                setLocalStores(parseLocalStores(data?.localStores));
            } catch (error) {
                console.error('Failed to load extra homepage sections', error);
            }
        };
        load();
    }, []);

    const uploadImage = async (key, file, apply) => {
        if (!file) return;
        setUploadingKey(key);
        try {
            const compressedFile = await compressImage(file, { quality: 0.75, maxWidth: 1400 });
            const formData = new FormData();
            formData.append('image', compressedFile);
            const { data } = await api.post('/upload', formData);
            apply(String(data).replace(/\\/g, '/'));
        } catch (error) {
            alert('Image upload failed. Try a smaller image.');
        } finally {
            setUploadingKey('');
        }
    };

    const saveSection = async (section, payload, successText) => {
        setMessage('');
        try {
            await api.put(`/content/${section}`, payload);
            setMessage(successText);
        } catch (error) {
            alert(error.response?.data?.message || 'Could not save this section');
        }
    };

    return (
        <div className="space-y-8">
            {message && <p className="text-sm font-semibold text-emerald-700">{message}</p>}

            <div className="bg-white p-6 rounded-lg shadow border">
                <h2 className="text-xl font-bold text-primary mb-4 border-b pb-2">Dr. Meera Patel / Vaidya Consultation</h2>
                <form
                    className="space-y-4"
                    onSubmit={(e) => {
                        e.preventDefault();
                        saveSection(CONSULTATION_SECTION, serializeConsultation(consultation), 'Doctor consultation section saved.');
                    }}
                >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input className={fieldClass} value={consultation.title} onChange={(e) => setConsultation({ ...consultation, title: e.target.value })} placeholder="Doctor name" />
                        <input className={fieldClass} value={consultation.subtitle} onChange={(e) => setConsultation({ ...consultation, subtitle: e.target.value })} placeholder="Experience / location" />
                        <input className={fieldClass} value={consultation.badge} onChange={(e) => setConsultation({ ...consultation, badge: e.target.value })} placeholder="Clinic badge" />
                        <input className={fieldClass} value={consultation.hours} onChange={(e) => setConsultation({ ...consultation, hours: e.target.value })} placeholder="Hours" />
                        <input className={`${fieldClass} md:col-span-2`} value={consultation.heading} onChange={(e) => setConsultation({ ...consultation, heading: e.target.value })} placeholder="Heading" />
                        <textarea className={`${fieldClass} md:col-span-2 h-24`} value={consultation.description} onChange={(e) => setConsultation({ ...consultation, description: e.target.value })} placeholder="Description" />
                        <textarea className={`${fieldClass} md:col-span-2 h-20`} value={consultation.quote} onChange={(e) => setConsultation({ ...consultation, quote: e.target.value })} placeholder="Quote" />
                        <input className={fieldClass} value={consultation.ctaText} onChange={(e) => setConsultation({ ...consultation, ctaText: e.target.value })} placeholder="Call-back button" />
                        <input className={fieldClass} value={consultation.ctaLink} onChange={(e) => setConsultation({ ...consultation, ctaLink: e.target.value })} placeholder="WhatsApp button" />
                    </div>
                    <ImageField
                        label="Doctor photo"
                        value={consultation.image}
                        uploading={uploadingKey === 'consultation'}
                        onChange={(value) => setConsultation({ ...consultation, image: value })}
                        onUpload={(file) => uploadImage('consultation', file, (value) => setConsultation((prev) => ({ ...prev, image: value })))}
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {consultation.promises.map((promise, index) => (
                            <div key={index} className="rounded-xl border border-gray-200 p-3 space-y-2">
                                <input className={fieldClass} value={promise.title} onChange={(e) => {
                                    const promises = [...consultation.promises];
                                    promises[index] = { ...promise, title: e.target.value };
                                    setConsultation({ ...consultation, promises });
                                }} placeholder="Promise title" />
                                <textarea className={`${fieldClass} h-16`} value={promise.desc} onChange={(e) => {
                                    const promises = [...consultation.promises];
                                    promises[index] = { ...promise, desc: e.target.value };
                                    setConsultation({ ...consultation, promises });
                                }} placeholder="Promise description" />
                            </div>
                        ))}
                    </div>
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <p className="text-xs font-bold uppercase text-gray-500">Health concern chips</p>
                            <button type="button" className="text-xs font-bold text-primary" onClick={() => setConsultation({ ...consultation, concerns: [...consultation.concerns, 'New concern'] })}>
                                <Plus size={14} className="inline" /> Add
                            </button>
                        </div>
                        {consultation.concerns.map((concern, index) => (
                            <div key={index} className="flex gap-2">
                                <input className={fieldClass} value={concern} onChange={(e) => {
                                    const concerns = [...consultation.concerns];
                                    concerns[index] = e.target.value;
                                    setConsultation({ ...consultation, concerns });
                                }} />
                                <button type="button" onClick={() => setConsultation({ ...consultation, concerns: consultation.concerns.filter((_, i) => i !== index) })} className="text-red-500">
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        ))}
                    </div>
                    <button type="submit" className="bg-primary text-white px-4 py-2 rounded flex items-center gap-2">
                        <Save size={16} /> Save Doctor Section
                    </button>
                </form>
            </div>

            <div className="bg-white p-6 rounded-lg shadow border">
                <div className="flex justify-between items-center mb-4 border-b pb-2">
                    <h2 className="text-xl font-bold text-primary">Client Attachment & Trust Wall</h2>
                    <button
                        type="button"
                        className="bg-secondary text-primary text-xs px-3 py-1 rounded-md font-bold"
                        onClick={() => setTrustWall({
                            ...trustWall,
                            stories: [...trustWall.stories, { quote: '', name: '', city: '', product: '', photo: '', repeatOrder: 'Verified Buyer' }],
                        })}
                    >
                        <Plus size={14} className="inline" /> Add Story
                    </button>
                </div>
                <form
                    className="space-y-4"
                    onSubmit={(e) => {
                        e.preventDefault();
                        saveSection(TRUST_WALL_SECTION, serializeTrustWall(trustWall), 'Trust wall saved.');
                    }}
                >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input className={fieldClass} value={trustWall.title} onChange={(e) => setTrustWall({ ...trustWall, title: e.target.value })} placeholder="Eyebrow" />
                        <input className={fieldClass} value={trustWall.subtitle} onChange={(e) => setTrustWall({ ...trustWall, subtitle: e.target.value })} placeholder="Heading" />
                        <input className={fieldClass} value={trustWall.rating} onChange={(e) => setTrustWall({ ...trustWall, rating: e.target.value })} placeholder="Rating" />
                        <input className={fieldClass} value={trustWall.buyers} onChange={(e) => setTrustWall({ ...trustWall, buyers: e.target.value })} placeholder="Buyer count" />
                        <input className={fieldClass} value={trustWall.repeatRate} onChange={(e) => setTrustWall({ ...trustWall, repeatRate: e.target.value })} placeholder="Repeat rate" />
                        <input className={fieldClass} value={trustWall.repeatSub} onChange={(e) => setTrustWall({ ...trustWall, repeatSub: e.target.value })} placeholder="Repeat subtitle" />
                    </div>
                    <ImageField
                        label="Trust wall photo"
                        value={trustWall.image}
                        uploading={uploadingKey === 'trustWall'}
                        onChange={(value) => setTrustWall({ ...trustWall, image: value })}
                        onUpload={(file) => uploadImage('trustWall', file, (value) => setTrustWall((prev) => ({ ...prev, image: value })))}
                    />
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {trustWall.bars.map((bar, index) => (
                            <div key={index} className="flex gap-2">
                                <input className={fieldClass} value={bar.label} onChange={(e) => {
                                    const bars = [...trustWall.bars];
                                    bars[index] = { ...bar, label: e.target.value };
                                    setTrustWall({ ...trustWall, bars });
                                }} />
                                <input className={fieldClass} value={bar.pct} onChange={(e) => {
                                    const bars = [...trustWall.bars];
                                    bars[index] = { ...bar, pct: e.target.value };
                                    setTrustWall({ ...trustWall, bars });
                                }} />
                            </div>
                        ))}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {trustWall.stories.map((story, index) => (
                            <div key={index} className="relative rounded-xl border border-gray-200 p-4 space-y-2">
                                <button type="button" className="absolute top-2 right-2 text-red-500" onClick={() => setTrustWall({ ...trustWall, stories: trustWall.stories.filter((_, i) => i !== index) })}>
                                    <Trash2 size={16} />
                                </button>
                                <input className={fieldClass} value={story.name} onChange={(e) => {
                                    const stories = [...trustWall.stories];
                                    stories[index] = { ...story, name: e.target.value };
                                    setTrustWall({ ...trustWall, stories });
                                }} placeholder="Name" />
                                <input className={fieldClass} value={story.city} onChange={(e) => {
                                    const stories = [...trustWall.stories];
                                    stories[index] = { ...story, city: e.target.value };
                                    setTrustWall({ ...trustWall, stories });
                                }} placeholder="City" />
                                <input className={fieldClass} value={story.product} onChange={(e) => {
                                    const stories = [...trustWall.stories];
                                    stories[index] = { ...story, product: e.target.value };
                                    setTrustWall({ ...trustWall, stories });
                                }} placeholder="Product" />
                                <input className={fieldClass} value={story.repeatOrder} onChange={(e) => {
                                    const stories = [...trustWall.stories];
                                    stories[index] = { ...story, repeatOrder: e.target.value };
                                    setTrustWall({ ...trustWall, stories });
                                }} placeholder="Badge" />
                                <textarea className={`${fieldClass} h-20`} value={story.quote} onChange={(e) => {
                                    const stories = [...trustWall.stories];
                                    stories[index] = { ...story, quote: e.target.value };
                                    setTrustWall({ ...trustWall, stories });
                                }} placeholder="Story" />
                                <ImageField
                                    label="Story photo"
                                    value={story.photo}
                                    uploading={uploadingKey === `story-${index}`}
                                    onChange={(value) => {
                                        const stories = [...trustWall.stories];
                                        stories[index] = { ...story, photo: value };
                                        setTrustWall({ ...trustWall, stories });
                                    }}
                                    onUpload={(file) => uploadImage(`story-${index}`, file, (value) => {
                                        setTrustWall((prev) => {
                                            const stories = [...prev.stories];
                                            stories[index] = { ...stories[index], photo: value };
                                            return { ...prev, stories };
                                        });
                                    })}
                                />
                            </div>
                        ))}
                    </div>
                    <button type="submit" className="bg-primary text-white px-4 py-2 rounded flex items-center gap-2">
                        <Save size={16} /> Save Trust Wall
                    </button>
                </form>
            </div>

            <div className="bg-white p-6 rounded-lg shadow border">
                <h2 className="text-xl font-bold text-primary mb-4 border-b pb-2">Product Page: From the Brand</h2>
                <form
                    className="space-y-4"
                    onSubmit={(e) => {
                        e.preventDefault();
                        saveSection(FROM_BRAND_SECTION, serializeFromBrand(fromBrand), 'From the Brand section saved.');
                    }}
                >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input className={fieldClass} value={fromBrand.title} onChange={(e) => setFromBrand({ ...fromBrand, title: e.target.value })} placeholder="Section title" />
                        <input className={fieldClass} value={fromBrand.swipeHint} onChange={(e) => setFromBrand({ ...fromBrand, swipeHint: e.target.value })} placeholder="Mobile swipe hint" />
                    </div>
                    <p className="text-xs font-bold uppercase text-gray-500">Mobile cards</p>
                    {fromBrand.mobileCards.map((card, index) => (
                        <div key={index} className="rounded-xl border border-gray-200 p-3 grid grid-cols-1 md:grid-cols-2 gap-3">
                            <input className={fieldClass} value={card.badge} onChange={(e) => {
                                const mobileCards = [...fromBrand.mobileCards];
                                mobileCards[index] = { ...card, badge: e.target.value };
                                setFromBrand({ ...fromBrand, mobileCards });
                            }} placeholder="Badge" />
                            <input className={fieldClass} value={card.title} onChange={(e) => {
                                const mobileCards = [...fromBrand.mobileCards];
                                mobileCards[index] = { ...card, title: e.target.value };
                                setFromBrand({ ...fromBrand, mobileCards });
                            }} placeholder="Title" />
                            <textarea className={`${fieldClass} md:col-span-2 h-16`} value={card.description} onChange={(e) => {
                                const mobileCards = [...fromBrand.mobileCards];
                                mobileCards[index] = { ...card, description: e.target.value };
                                setFromBrand({ ...fromBrand, mobileCards });
                            }} placeholder="Description" />
                            <ImageField
                                label="Card image"
                                value={card.image}
                                uploading={uploadingKey === `mobile-brand-${index}`}
                                onChange={(value) => {
                                    const mobileCards = [...fromBrand.mobileCards];
                                    mobileCards[index] = { ...card, image: value };
                                    setFromBrand({ ...fromBrand, mobileCards });
                                }}
                                onUpload={(file) => uploadImage(`mobile-brand-${index}`, file, (value) => {
                                    setFromBrand((prev) => {
                                        const mobileCards = [...prev.mobileCards];
                                        mobileCards[index] = { ...mobileCards[index], image: value };
                                        return { ...prev, mobileCards };
                                    });
                                })}
                            />
                        </div>
                    ))}
                    <p className="text-xs font-bold uppercase text-gray-500">Desktop cards</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <input className={fieldClass} value={fromBrand.desktopHero.badge} onChange={(e) => setFromBrand({ ...fromBrand, desktopHero: { ...fromBrand.desktopHero, badge: e.target.value } })} placeholder="Hero badge" />
                        <input className={fieldClass} value={fromBrand.desktopHero.title} onChange={(e) => setFromBrand({ ...fromBrand, desktopHero: { ...fromBrand.desktopHero, title: e.target.value } })} placeholder="Hero title" />
                        <input className={fieldClass} value={fromBrand.desktopHero.subtitle} onChange={(e) => setFromBrand({ ...fromBrand, desktopHero: { ...fromBrand.desktopHero, subtitle: e.target.value } })} placeholder="Hero subtitle" />
                        <input className={fieldClass} value={fromBrand.desktopHero.caption} onChange={(e) => setFromBrand({ ...fromBrand, desktopHero: { ...fromBrand.desktopHero, caption: e.target.value } })} placeholder="Hero caption" />
                    </div>
                    <ImageField
                        label="Desktop hero image"
                        value={fromBrand.desktopHero.image}
                        uploading={uploadingKey === 'desktop-hero'}
                        onChange={(value) => setFromBrand({ ...fromBrand, desktopHero: { ...fromBrand.desktopHero, image: value } })}
                        onUpload={(file) => uploadImage('desktop-hero', file, (value) => setFromBrand((prev) => ({ ...prev, desktopHero: { ...prev.desktopHero, image: value } })))}
                    />
                    <input className={fieldClass} value={fromBrand.desktopGuide.overlay} onChange={(e) => setFromBrand({ ...fromBrand, desktopGuide: { ...fromBrand.desktopGuide, overlay: e.target.value } })} placeholder="Guide overlay" />
                    <textarea className={`${fieldClass} h-20`} value={fromBrand.desktopGuide.description} onChange={(e) => setFromBrand({ ...fromBrand, desktopGuide: { ...fromBrand.desktopGuide, description: e.target.value } })} placeholder="Guide description" />
                    <ImageField
                        label="Desktop guide image"
                        value={fromBrand.desktopGuide.image}
                        uploading={uploadingKey === 'desktop-guide'}
                        onChange={(value) => setFromBrand({ ...fromBrand, desktopGuide: { ...fromBrand.desktopGuide, image: value } })}
                        onUpload={(file) => uploadImage('desktop-guide', file, (value) => setFromBrand((prev) => ({ ...prev, desktopGuide: { ...prev.desktopGuide, image: value } })))}
                    />
                    <input className={fieldClass} value={fromBrand.desktopRangeTitle} onChange={(e) => setFromBrand({ ...fromBrand, desktopRangeTitle: e.target.value })} placeholder="Range title" />
                    {fromBrand.desktopRange.map((item, index) => (
                        <div key={index} className="grid grid-cols-1 md:grid-cols-2 gap-3 rounded-xl border border-gray-200 p-3">
                            <input className={fieldClass} value={item.label} onChange={(e) => {
                                const desktopRange = [...fromBrand.desktopRange];
                                desktopRange[index] = { ...item, label: e.target.value };
                                setFromBrand({ ...fromBrand, desktopRange });
                            }} placeholder="Range label" />
                            <ImageField
                                label="Range image"
                                value={item.image}
                                uploading={uploadingKey === `range-${index}`}
                                onChange={(value) => {
                                    const desktopRange = [...fromBrand.desktopRange];
                                    desktopRange[index] = { ...item, image: value };
                                    setFromBrand({ ...fromBrand, desktopRange });
                                }}
                                onUpload={(file) => uploadImage(`range-${index}`, file, (value) => {
                                    setFromBrand((prev) => {
                                        const desktopRange = [...prev.desktopRange];
                                        desktopRange[index] = { ...desktopRange[index], image: value };
                                        return { ...prev, desktopRange };
                                    });
                                })}
                            />
                        </div>
                    ))}
                    <input className={fieldClass} value={fromBrand.desktopDoctor.eyebrow} onChange={(e) => setFromBrand({ ...fromBrand, desktopDoctor: { ...fromBrand.desktopDoctor, eyebrow: e.target.value } })} placeholder="Doctor eyebrow" />
                    <input className={fieldClass} value={fromBrand.desktopDoctor.title} onChange={(e) => setFromBrand({ ...fromBrand, desktopDoctor: { ...fromBrand.desktopDoctor, title: e.target.value } })} placeholder="Doctor title" />
                    <textarea className={`${fieldClass} h-16`} value={fromBrand.desktopDoctor.description} onChange={(e) => setFromBrand({ ...fromBrand, desktopDoctor: { ...fromBrand.desktopDoctor, description: e.target.value } })} placeholder="Doctor description" />
                    <ImageField
                        label="Doctor image"
                        value={fromBrand.desktopDoctor.image}
                        uploading={uploadingKey === 'desktop-doctor'}
                        onChange={(value) => setFromBrand({ ...fromBrand, desktopDoctor: { ...fromBrand.desktopDoctor, image: value } })}
                        onUpload={(file) => uploadImage('desktop-doctor', file, (value) => setFromBrand((prev) => ({ ...prev, desktopDoctor: { ...prev.desktopDoctor, image: value } })))}
                    />
                    <button type="submit" className="bg-primary text-white px-4 py-2 rounded flex items-center gap-2">
                        <Save size={16} /> Save From the Brand
                    </button>
                </form>
            </div>

            <div className="bg-white p-6 rounded-lg shadow border">
                <div className="flex justify-between items-center mb-4 border-b pb-2">
                    <h2 className="text-xl font-bold text-primary">Local Stores</h2>
                    <button
                        type="button"
                        className="bg-secondary text-primary text-xs px-3 py-1 rounded-md font-bold"
                        onClick={() => setLocalStores({
                            ...localStores,
                            items: [...localStores.items, { name: '', city: '', address: '', phone: '', hours: '', mapUrl: '', image: '' }],
                        })}
                    >
                        <Plus size={14} className="inline" /> Add Store
                    </button>
                </div>
                <form
                    className="space-y-4"
                    onSubmit={(e) => {
                        e.preventDefault();
                        saveSection(LOCAL_STORES_SECTION, serializeLocalStores(localStores), 'Local stores saved.');
                    }}
                >
                    <input className={fieldClass} value={localStores.title} onChange={(e) => setLocalStores({ ...localStores, title: e.target.value })} placeholder="Section title" />
                    <textarea className={`${fieldClass} h-16`} value={localStores.subtitle} onChange={(e) => setLocalStores({ ...localStores, subtitle: e.target.value })} placeholder="Section subtitle" />
                    {localStores.items.map((store, index) => (
                        <div key={index} className="relative rounded-xl border border-gray-200 p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                            <button type="button" className="absolute top-2 right-2 text-red-500" onClick={() => setLocalStores({ ...localStores, items: localStores.items.filter((_, i) => i !== index) })}>
                                <Trash2 size={16} />
                            </button>
                            <input className={fieldClass} value={store.name} onChange={(e) => {
                                const items = [...localStores.items];
                                items[index] = { ...store, name: e.target.value };
                                setLocalStores({ ...localStores, items });
                            }} placeholder="Store name" />
                            <input className={fieldClass} value={store.city} onChange={(e) => {
                                const items = [...localStores.items];
                                items[index] = { ...store, city: e.target.value };
                                setLocalStores({ ...localStores, items });
                            }} placeholder="City" />
                            <textarea className={`${fieldClass} md:col-span-2 h-16`} value={store.address} onChange={(e) => {
                                const items = [...localStores.items];
                                items[index] = { ...store, address: e.target.value };
                                setLocalStores({ ...localStores, items });
                            }} placeholder="Address" />
                            <input className={fieldClass} value={store.phone} onChange={(e) => {
                                const items = [...localStores.items];
                                items[index] = { ...store, phone: e.target.value };
                                setLocalStores({ ...localStores, items });
                            }} placeholder="Phone" />
                            <input className={fieldClass} value={store.hours} onChange={(e) => {
                                const items = [...localStores.items];
                                items[index] = { ...store, hours: e.target.value };
                                setLocalStores({ ...localStores, items });
                            }} placeholder="Hours" />
                            <input className={`${fieldClass} md:col-span-2`} value={store.mapUrl} onChange={(e) => {
                                const items = [...localStores.items];
                                items[index] = { ...store, mapUrl: e.target.value };
                                setLocalStores({ ...localStores, items });
                            }} placeholder="Google Maps URL" />
                            <ImageField
                                label="Store photo"
                                value={store.image}
                                uploading={uploadingKey === `store-${index}`}
                                onChange={(value) => {
                                    const items = [...localStores.items];
                                    items[index] = { ...store, image: value };
                                    setLocalStores({ ...localStores, items });
                                }}
                                onUpload={(file) => uploadImage(`store-${index}`, file, (value) => {
                                    setLocalStores((prev) => {
                                        const items = [...prev.items];
                                        items[index] = { ...items[index], image: value };
                                        return { ...prev, items };
                                    });
                                })}
                            />
                        </div>
                    ))}
                    <button type="submit" className="bg-primary text-white px-4 py-2 rounded flex items-center gap-2">
                        <Save size={16} /> Save Local Stores
                    </button>
                </form>
            </div>
        </div>
    );
};

export default HomeSectionEditors;
