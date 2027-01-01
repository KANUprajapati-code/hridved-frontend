export const SITE_COPY_SECTION = 'siteCopy';

export const SITE_COPY_DEFAULTS = {
    announcementHome: '🌿 100% Authentic Classical Ayurveda • Free Shipping ₹999+',
    announcementOther: 'Free Shipping above ₹999 • Cash on Delivery Available • Ayush GMP Certified • Vaidya Helpline: +91 89804 11390',
    announcementDesktop: 'Delivering to India | Free Shipping above ₹999',
    productAnnouncementMobile: 'Free Shipping ₹999+ • COD Available • Ayush GMP',
    productAnnouncementDesktop: 'Free Shipping above ₹999 • Cash on Delivery Available • Ayush GMP Certified • Vaidya Helpline: +91 89804 11390',
    brandName: 'HRIDVED',
    brandTagline: 'AYURVEDA',
    loginLabel: 'LOGIN',
    headerEmail: 'hridved.customercare@gmail.com',
    facebookUrl: 'https://facebook.com',
    instagramUrl: 'https://instagram.com',
    twitterUrl: 'https://twitter.com',

    popupEnabled: 'true',
    popupDelayMs: '1800',
    popupBadge: 'Classical Bal Sanskar',
    popupTitle: 'Hridved 24K Gold Suvarnaprashan Drops',
    popupProductName: 'Hridved 24K Gold Suvarnaprashan Drops (15ml)',
    popupProductId: '69999d3f601a51e1407f45cc',
    popupImage: 'https://res.cloudinary.com/dzyyckpal/image/upload/v1795403666/hridved_uploads/HRIDVED_Suvarnaprashan_Drops_8K_fidelity_upscale-1795403666515.jpg',
    popupAgeLabel: 'For Kids (0 - 16 Years)',
    popupDescription: 'Prepared with 24K Swarna Bhasma, Brahmi, Shankhpushpi, Desi Cow Ghee & Honey for memory, immunity, and healthy growth.',
    popupPrice: '899',
    popupMrp: '999',
    popupGoldBadge: '24K Gold Ash',
    popupCertBadge: '100% Ayush Certified',
    popupBuyText: 'Buy Now',
    popupCartText: 'Add to Cart',
    popupDismissText: 'No thanks, continue browsing site',

    homeConcernTitle: 'Shop by Concern',
    homeConcernCta: 'View All',
    homeProductsTitle: 'Loved by Families',
    homeProductsCta: 'All Products',
    homeCombosTitle: 'Family Value Combos',
    homeFaqTitle: 'Questions Families Often Ask',
    homeTalkCta: 'Talk to Vaidya',

    productAddToCart: 'Add to Cart',
    productBuyNow: 'Buy Now',
    productAdded: 'Added to Cart!',
    productSelectPack: 'Select Pack Size',
    productDescriptionTitle: 'Product Description',

    cartTitle: 'Your Bag',
    cartEmpty: 'Your basket is empty',
    cartCheckout: 'Proceed to Fast Checkout',
    cartSavings: 'Your Instant Savings',
    cartTotal: 'Total Payable',

    footerBlurb: 'Authentic Ayurvedic medicines and treatments since 2020. Bringing the wisdom of Ayurveda to the modern world.',
    footerAddress: '1st Floor, Girishbhai Hospital Complex, Prantij, Gujarat — 383205. Authentic Ayurvedic formulations since 2020.',
    footerPromise: 'Ayush GMP Certified • Cruelty Free • Lab Tested Purity',
    footerPhoneLabel: 'Phone & WhatsApp',
    footerPhone1: '+91 89804 11390',
    footerPhone2: '+91 79909 34095',
    footerEmail: 'hridved.customercare@gmail.com',
    footerCopyright: 'HRIDVED AYURVEDA. All rights reserved.',
    footerQuickLinks: 'Quick Links',
    footerSupport: 'Support & Legal',
    footerContact: 'Get In Touch',

    whatsappNumber: '917990934095',
    whatsappMessage: 'Namaste Hridved Support! Mujhe aapke Ayurvedic products, delivery, ya order ke baare mein jankari chahiye.',

    privacyTitle: 'Privacy Policy',
    privacyIntro: 'At HRIDVED AYURVEDA, we are committed to protecting your privacy and ensuring the security of your personal information.',
    termsTitle: 'Terms & Conditions',
    contactTitle: 'Contact Us',
    contactSubtitle: 'Speak with our Prantij clinic team for product guidance, orders, and Vaidya support.',
};

export const SITE_EDITOR_GROUPS = [
    {
        id: 'popup',
        title: 'Offer Popup',
        description: 'Homepage offer popup text, image, price, and buttons.',
        fields: [
            { key: 'popupEnabled', label: 'Show popup', type: 'toggle' },
            { key: 'popupDelayMs', label: 'Popup delay (ms)', type: 'text' },
            { key: 'popupBadge', label: 'Top badge', type: 'text' },
            { key: 'popupTitle', label: 'Popup title', type: 'text' },
            { key: 'popupProductName', label: 'Product name', type: 'text' },
            { key: 'popupProductId', label: 'Product ID', type: 'text' },
            { key: 'popupImage', label: 'Popup image URL', type: 'image' },
            { key: 'popupAgeLabel', label: 'Age label', type: 'text' },
            { key: 'popupDescription', label: 'Popup description', type: 'textarea' },
            { key: 'popupPrice', label: 'Selling price', type: 'text' },
            { key: 'popupMrp', label: 'MRP', type: 'text' },
            { key: 'popupGoldBadge', label: 'Gold badge', type: 'text' },
            { key: 'popupCertBadge', label: 'Certified badge', type: 'text' },
            { key: 'popupBuyText', label: 'Buy button', type: 'text' },
            { key: 'popupCartText', label: 'Cart button', type: 'text' },
            { key: 'popupDismissText', label: 'Dismiss text', type: 'text' },
        ],
    },
    {
        id: 'header',
        title: 'Header & Announcement',
        description: 'Top bars, brand name, login label, and social links.',
        fields: [
            { key: 'announcementHome', label: 'Homepage announcement', type: 'text' },
            { key: 'announcementOther', label: 'Other pages announcement', type: 'text' },
            { key: 'announcementDesktop', label: 'Desktop location bar', type: 'text' },
            { key: 'productAnnouncementMobile', label: 'Product page mobile bar', type: 'text' },
            { key: 'productAnnouncementDesktop', label: 'Product page desktop bar', type: 'text' },
            { key: 'brandName', label: 'Brand name', type: 'text' },
            { key: 'brandTagline', label: 'Brand tagline', type: 'text' },
            { key: 'loginLabel', label: 'Login label', type: 'text' },
            { key: 'headerEmail', label: 'Header email', type: 'text' },
            { key: 'facebookUrl', label: 'Facebook URL', type: 'text' },
            { key: 'instagramUrl', label: 'Instagram URL', type: 'text' },
            { key: 'twitterUrl', label: 'Twitter URL', type: 'text' },
        ],
    },
    {
        id: 'homepage',
        title: 'Homepage Text',
        description: 'Section headings and homepage buttons.',
        fields: [
            { key: 'homeConcernTitle', label: 'Category section title', type: 'text' },
            { key: 'homeConcernCta', label: 'Category view-all text', type: 'text' },
            { key: 'homeProductsTitle', label: 'Products section title', type: 'text' },
            { key: 'homeProductsCta', label: 'Products view-all text', type: 'text' },
            { key: 'homeCombosTitle', label: 'Combos section title', type: 'text' },
            { key: 'homeFaqTitle', label: 'FAQ section title', type: 'text' },
            { key: 'homeTalkCta', label: 'Talk to Vaidya button', type: 'text' },
        ],
    },
    {
        id: 'product',
        title: 'Product Page',
        description: 'Product page buttons and labels.',
        fields: [
            { key: 'productAddToCart', label: 'Add to Cart', type: 'text' },
            { key: 'productBuyNow', label: 'Buy Now', type: 'text' },
            { key: 'productAdded', label: 'Added message', type: 'text' },
            { key: 'productSelectPack', label: 'Pack size label', type: 'text' },
            { key: 'productDescriptionTitle', label: 'Description heading', type: 'text' },
        ],
    },
    {
        id: 'cart',
        title: 'Cart',
        description: 'Cart drawer titles and checkout button.',
        fields: [
            { key: 'cartTitle', label: 'Cart title', type: 'text' },
            { key: 'cartEmpty', label: 'Empty cart text', type: 'text' },
            { key: 'cartCheckout', label: 'Checkout button', type: 'text' },
            { key: 'cartSavings', label: 'Savings label', type: 'text' },
            { key: 'cartTotal', label: 'Total label', type: 'text' },
        ],
    },
    {
        id: 'footer',
        title: 'Footer & Contact',
        description: 'Footer text, phone, email, and WhatsApp.',
        fields: [
            { key: 'footerBlurb', label: 'Footer about text', type: 'textarea' },
            { key: 'footerAddress', label: 'Footer address', type: 'textarea' },
            { key: 'footerPromise', label: 'Quality promise', type: 'text' },
            { key: 'footerPhoneLabel', label: 'Phone label', type: 'text' },
            { key: 'footerPhone1', label: 'Phone / WhatsApp 1', type: 'text' },
            { key: 'footerPhone2', label: 'Phone 2', type: 'text' },
            { key: 'footerEmail', label: 'Footer email', type: 'text' },
            { key: 'footerCopyright', label: 'Copyright text', type: 'text' },
            { key: 'footerQuickLinks', label: 'Quick links heading', type: 'text' },
            { key: 'footerSupport', label: 'Support heading', type: 'text' },
            { key: 'footerContact', label: 'Contact heading', type: 'text' },
            { key: 'whatsappNumber', label: 'WhatsApp number', type: 'text' },
            { key: 'whatsappMessage', label: 'WhatsApp default message', type: 'textarea' },
        ],
    },
    {
        id: 'pages',
        title: 'Policy & Contact Pages',
        description: 'Titles and intro text for support pages.',
        fields: [
            { key: 'privacyTitle', label: 'Privacy page title', type: 'text' },
            { key: 'privacyIntro', label: 'Privacy intro', type: 'textarea' },
            { key: 'termsTitle', label: 'Terms page title', type: 'text' },
            { key: 'contactTitle', label: 'Contact page title', type: 'text' },
            { key: 'contactSubtitle', label: 'Contact page subtitle', type: 'textarea' },
        ],
    },
];

export const parseSiteCopy = (contentMap = {}) => {
    const next = { ...SITE_COPY_DEFAULTS };
    const section = contentMap?.[SITE_COPY_SECTION] || {};

    if (section.payload && typeof section.payload === 'object') {
        Object.entries(section.payload).forEach(([key, value]) => {
            if (value !== undefined && value !== null && String(value).length > 0) {
                next[key] = String(value);
            }
        });
    }

    if (Array.isArray(section.items)) {
        section.items.forEach((item) => {
            if (item?.title && item.description !== undefined && item.description !== null) {
                next[item.title] = String(item.description);
            }
        });
    }

    return next;
};

export const serializeSiteCopy = (copy) => ({
    title: 'Website Copy',
    subtitle: 'Editable storefront text, popup, header, footer, and buttons',
    payload: copy,
    items: Object.entries(copy).map(([title, description]) => ({
        title,
        description: String(description ?? ''),
        isActive: true,
    })),
});

export const isCopyEnabled = (value) => String(value).toLowerCase() !== 'false';
