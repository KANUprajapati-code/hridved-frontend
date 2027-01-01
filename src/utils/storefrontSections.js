export const CONSULTATION_SECTION = 'consultation';
export const TRUST_WALL_SECTION = 'trustWall';
export const FROM_BRAND_SECTION = 'fromTheBrand';
export const LOCAL_STORES_SECTION = 'localStores';
export const PRODUCT_MEDIA_SECTION = 'productPageMedia';

export const CONSULTATION_DEFAULTS = {
    title: 'Dr. Meera Patel, B.A.M.S.',
    subtitle: '14+ yrs • Prantij',
    description:
        'We never believe in one-size-fits-all bottles. Pick your family’s health concern below and Dr. Meera Patel’s clinic team in Prantij will call you back for a complimentary 15-minute consultation.',
    image: '/images/stitch/image_7.png',
    ctaText: 'Request Free Call-Back',
    ctaLink: 'WhatsApp Vaidya',
    heading: 'Not sure what suits your family? Speak with our Vaidya.',
    badge: 'Prantij Clinic Open • Avg Call-Back 12m',
    hours: 'Direct Doctor Consultation • Mon–Sat, 10 AM – 7 PM',
    quote: '“Har bacche aur parivar ki prakriti alag hoti hai — sahi maatra aur samay jaan kar lena hi asli Ayurveda hai.”',
    promises: [
        { num: '01', title: 'Lab-Tested Purity', desc: 'Every Gujarat batch checked for zero heavy metals & zero steroids.' },
        { num: '02', title: 'Safe Cash on Delivery', desc: 'Pay only when the sealed parcel reaches your doorstep.' },
        { num: '03', title: 'Real Vaidya Guidance', desc: 'Speak directly with B.A.M.S. doctors — never an automated bot.' },
        { num: '04', title: '7-Day Easy Replacement', desc: 'Not happy or damaged bottle? Instant doorstep pickup & refund.' },
    ],
    concerns: [
        'Child Immunity & Focus',
        'Hair Fall & Thinning',
        'Low Energy & Digestion',
        'Skin Dullness',
    ],
};

export const TRUST_WALL_DEFAULTS = {
    title: 'Client Attachment & Trust Wall',
    subtitle: 'Letters & Photos from Indian Families',
    image: '/images/stitch/image_8.png',
    imageAlt: 'Smiling Indian mother and child at home',
    rating: '4.8',
    buyers: '4,820+ Verified Buyers',
    repeatRate: '94% Repeat Family Rate',
    repeatSub: 'Pan-India Households',
    bars: [
        { label: '5★', pct: '86%' },
        { label: '4★', pct: '11%' },
        { label: '3★', pct: '3%' },
    ],
    stories: [
        {
            quote: '“My 5-year-old son used to catch a cold every monsoon. After 3 months of Hridved Suvarnaprashan, his appetite and morning energy have visibly improved.”',
            name: 'Priya Desai',
            city: 'Ahmedabad',
            product: 'Suvarnaprashan Drop 15ml',
            photo: '/images/stitch/image_8.png',
            repeatOrder: '4th Repeat Order',
        },
        {
            quote: '“What I love is that their doctor actually called back to explain the right hair oiling routine. Keshya oil reduced my post-stress hair fall in 4 weeks.”',
            name: 'Rohan Kulkarni',
            city: 'Pune',
            product: 'Rosemary + Saffron Hair Oil',
            photo: '/images/stitch/image_10.png',
            repeatOrder: '3rd Repeat Order',
        },
        {
            quote: '“Kumkumadi Tailam felt pure from day one — zero artificial scent and visibly brighter skin tone in 3 weeks for my sister and me.”',
            name: 'Ananya Mehta',
            city: 'Surat',
            product: 'Kumkumadi Tailam 20ml',
            photo: '/images/stitch/image_11.png',
            repeatOrder: '2nd Repeat Order',
        },
    ],
};

export const FROM_BRAND_DEFAULTS = {
    title: 'From the brand',
    swipeHint: 'Swipe →',
    mobileCards: [
        {
            image: '/images/redesign/product-mobile/image_2.png',
            badge: 'HRIDVED',
            title: 'Healthier families with Ayurveda',
            description: 'Classical Vedic formulations made accessible for daily family wellness.',
        },
        {
            image: '/images/redesign/product-mobile/image_5.png',
            badge: 'AYUSH GMP',
            title: 'Everyday Ayurveda',
            description: 'Pure, small-batch remedies crafted fresh in Prantij, Gujarat.',
        },
        {
            image: '/images/redesign/product-mobile/image_6.png',
            badge: 'VAIDYA GUIDED',
            title: 'Doctor-Backed Purity',
            description: 'Every batch is lab-tested for heavy metals and microbial safety.',
        },
    ],
    desktopHero: {
        badge: 'HRIDVED',
        title: 'Healthier families with Ayurveda',
        subtitle: 'Holistic Formulations For Every Need',
        image: '/images/redesign/product/image_2.png',
        caption: 'Hridved — Embrace Ayurveda',
    },
    desktopGuide: {
        image: '/images/redesign/product/image_6.png',
        overlay: 'Your simple guide to everyday Ayurveda',
        description:
            'Hridved understands the worries in your mind. We strip away complexity and bring pure, unadulterated Ayurveda crafted fresh in Prantij, Gujarat.',
    },
    desktopRangeTitle: 'Pure Ayurvedic Range',
    desktopRange: [
        { image: '/images/redesign/product/image_1.png', label: 'Immunity' },
        { image: '/images/redesign/product/image_3.png', label: 'Avleh' },
        { image: '/images/redesign/product/image_5.png', label: 'Hair Care' },
        { image: '/images/redesign/product/image_7.png', label: 'Vitality' },
    ],
    desktopDoctor: {
        eyebrow: 'Formulated by the Experts',
        image: '/images/redesign/product/image_8.png',
        title: 'HRIDVED VAIDYA PANEL',
        description: 'Run by experienced Ayurvedic Vaidyas who test and approve every batch.',
    },
};

export const LOCAL_STORES_DEFAULTS = {
    title: 'Available at Our Local Stores',
    subtitle: 'Visit Hridved in person for fresh Prantij batches and Vaidya guidance.',
    items: [
        {
            name: 'Hridved Ayurveda Clinic & Store',
            city: 'Prantij, Gujarat',
            address: '1st Floor, Girishbhai Hospital Complex, Ahmedabad-Himatnagar Highway, Approach Road, Prantij, Gujarat 383205',
            phone: '+91 89804 11390',
            hours: 'Mon–Sat, 10 AM – 7 PM',
            mapUrl: 'https://maps.google.com/?q=Hridved+Ayurveda+Prantij',
            image: '/images/stitch/image_7.png',
        },
    ],
};

const asObject = (value) => (value && typeof value === 'object' && !Array.isArray(value) ? value : {});

const pickText = (value, fallback) => {
    if (value === undefined || value === null) return fallback;
    const text = String(value).trim();
    return text || fallback;
};

export const parseConsultation = (section = {}) => {
    const payload = asObject(section.payload);
    const concernItems = Array.isArray(section.items)
        ? section.items.map((item) => pickText(item?.title, '')).filter(Boolean)
        : [];
    return {
        ...CONSULTATION_DEFAULTS,
        title: pickText(section.title, CONSULTATION_DEFAULTS.title),
        subtitle: pickText(section.subtitle, CONSULTATION_DEFAULTS.subtitle),
        description: pickText(section.description, CONSULTATION_DEFAULTS.description),
        image: pickText(section.image, CONSULTATION_DEFAULTS.image),
        ctaText: pickText(section.ctaText, CONSULTATION_DEFAULTS.ctaText),
        ctaLink: pickText(section.ctaLink, CONSULTATION_DEFAULTS.ctaLink),
        heading: pickText(payload.heading, CONSULTATION_DEFAULTS.heading),
        badge: pickText(payload.badge, CONSULTATION_DEFAULTS.badge),
        hours: pickText(payload.hours, CONSULTATION_DEFAULTS.hours),
        quote: pickText(payload.quote, CONSULTATION_DEFAULTS.quote),
        promises: Array.isArray(payload.promises) && payload.promises.length
            ? payload.promises.map((item, idx) => ({
                  num: pickText(item?.num, CONSULTATION_DEFAULTS.promises[idx]?.num || String(idx + 1).padStart(2, '0')),
                  title: pickText(item?.title, CONSULTATION_DEFAULTS.promises[idx]?.title || ''),
                  desc: pickText(item?.desc, CONSULTATION_DEFAULTS.promises[idx]?.desc || ''),
              }))
            : CONSULTATION_DEFAULTS.promises,
        concerns: concernItems.length ? concernItems : CONSULTATION_DEFAULTS.concerns,
        isVisible: section.isVisible !== false,
    };
};

export const serializeConsultation = (data) => ({
    title: data.title,
    subtitle: data.subtitle,
    description: data.description,
    image: data.image,
    ctaText: data.ctaText,
    ctaLink: data.ctaLink,
    isVisible: data.isVisible !== false,
    items: (data.concerns || []).map((title) => ({ title, isActive: true })),
    payload: {
        heading: data.heading,
        badge: data.badge,
        hours: data.hours,
        quote: data.quote,
        promises: data.promises,
    },
});

export const parseTrustWall = (section = {}) => {
    const payload = asObject(section.payload);
    const stories = Array.isArray(section.items) && section.items.length
        ? section.items.map((item) => ({
              quote: pickText(item?.description, ''),
              name: pickText(item?.title, ''),
              city: pickText(item?.link, ''),
              product: pickText(item?.badge, ''),
              photo: pickText(item?.image, ''),
              repeatOrder: pickText(item?.icon, 'Verified Buyer'),
          })).filter((item) => item.name || item.quote)
        : TRUST_WALL_DEFAULTS.stories;
    return {
        ...TRUST_WALL_DEFAULTS,
        title: pickText(section.title, TRUST_WALL_DEFAULTS.title),
        subtitle: pickText(section.subtitle, TRUST_WALL_DEFAULTS.subtitle),
        image: pickText(section.image, TRUST_WALL_DEFAULTS.image),
        imageAlt: pickText(payload.imageAlt, TRUST_WALL_DEFAULTS.imageAlt),
        rating: pickText(payload.rating, TRUST_WALL_DEFAULTS.rating),
        buyers: pickText(payload.buyers, TRUST_WALL_DEFAULTS.buyers),
        repeatRate: pickText(payload.repeatRate, TRUST_WALL_DEFAULTS.repeatRate),
        repeatSub: pickText(payload.repeatSub, TRUST_WALL_DEFAULTS.repeatSub),
        bars: Array.isArray(payload.bars) && payload.bars.length ? payload.bars : TRUST_WALL_DEFAULTS.bars,
        stories,
        isVisible: section.isVisible !== false,
    };
};

export const serializeTrustWall = (data) => ({
    title: data.title,
    subtitle: data.subtitle,
    image: data.image,
    isVisible: data.isVisible !== false,
    items: (data.stories || []).map((story) => ({
        title: story.name,
        description: story.quote,
        link: story.city,
        badge: story.product,
        image: story.photo,
        icon: story.repeatOrder,
        isActive: true,
    })),
    payload: {
        imageAlt: data.imageAlt,
        rating: data.rating,
        buyers: data.buyers,
        repeatRate: data.repeatRate,
        repeatSub: data.repeatSub,
        bars: data.bars,
    },
});

export const parseFromBrand = (section = {}) => {
    const payload = asObject(section.payload);
    return {
        ...FROM_BRAND_DEFAULTS,
        title: pickText(section.title, FROM_BRAND_DEFAULTS.title),
        swipeHint: pickText(payload.swipeHint, FROM_BRAND_DEFAULTS.swipeHint),
        mobileCards: Array.isArray(payload.mobileCards) && payload.mobileCards.length
            ? payload.mobileCards
            : FROM_BRAND_DEFAULTS.mobileCards,
        desktopHero: { ...FROM_BRAND_DEFAULTS.desktopHero, ...asObject(payload.desktopHero) },
        desktopGuide: { ...FROM_BRAND_DEFAULTS.desktopGuide, ...asObject(payload.desktopGuide) },
        desktopRangeTitle: pickText(payload.desktopRangeTitle, FROM_BRAND_DEFAULTS.desktopRangeTitle),
        desktopRange: Array.isArray(payload.desktopRange) && payload.desktopRange.length
            ? payload.desktopRange
            : FROM_BRAND_DEFAULTS.desktopRange,
        desktopDoctor: { ...FROM_BRAND_DEFAULTS.desktopDoctor, ...asObject(payload.desktopDoctor) },
        isVisible: section.isVisible !== false,
    };
};

export const serializeFromBrand = (data) => ({
    title: data.title,
    isVisible: data.isVisible !== false,
    payload: {
        swipeHint: data.swipeHint,
        mobileCards: data.mobileCards,
        desktopHero: data.desktopHero,
        desktopGuide: data.desktopGuide,
        desktopRangeTitle: data.desktopRangeTitle,
        desktopRange: data.desktopRange,
        desktopDoctor: data.desktopDoctor,
    },
});

export const parseLocalStores = (section = {}) => {
    const items = Array.isArray(section.items) && section.items.length
        ? section.items.map((item) => ({
              name: pickText(item?.title, ''),
              city: pickText(item?.badge, ''),
              address: pickText(item?.description, ''),
              phone: pickText(item?.icon, ''),
              hours: pickText(item?.link, ''),
              mapUrl: pickText(item?.ctaLink, ''),
              image: pickText(item?.image, ''),
          }))
        : LOCAL_STORES_DEFAULTS.items;

    const payloadItems = Array.isArray(asObject(section.payload).items) ? section.payload.items : null;

    return {
        title: pickText(section.title, LOCAL_STORES_DEFAULTS.title),
        subtitle: pickText(section.subtitle, LOCAL_STORES_DEFAULTS.subtitle),
        items: payloadItems && payloadItems.length ? payloadItems : items,
        isVisible: section.isVisible !== false,
    };
};

export const serializeLocalStores = (data) => ({
    title: data.title,
    subtitle: data.subtitle,
    isVisible: data.isVisible !== false,
    items: (data.items || []).map((store) => ({
        title: store.name,
        badge: store.city,
        description: store.address,
        icon: store.phone,
        link: store.hours,
        image: store.image,
        isActive: true,
    })),
    payload: {
        items: data.items,
    },
});

export const getProductDescriptionMedia = (product, contentMap = {}) => {
    const payload = asObject(contentMap?.[PRODUCT_MEDIA_SECTION]?.payload);
    const saved = asObject(payload[product?._id]);
    return {
        descriptionImage: pickText(product?.descriptionImage, pickText(saved.descriptionImage, '')),
        descriptionSideImage: pickText(product?.descriptionSideImage, pickText(saved.descriptionSideImage, '')),
        descriptionBannerImage: pickText(product?.descriptionBannerImage, pickText(saved.descriptionBannerImage, '')),
    };
};

export const mergeProductMediaPayload = (existingPayload, productId, media) => ({
    ...asObject(existingPayload),
    [productId]: {
        descriptionImage: media.descriptionImage || '',
        descriptionSideImage: media.descriptionSideImage || '',
        descriptionBannerImage: media.descriptionBannerImage || '',
    },
});
