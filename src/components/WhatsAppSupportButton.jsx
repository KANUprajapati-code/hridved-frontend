import { useLocation } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { trackWebsiteEvent } from '../utils/websiteAnalytics';

const SUPPORT_WHATSAPP_NUMBER = '917990934095';

const WhatsAppSupportButton = () => {
    const location = useLocation();
    const isHidden =
        location.pathname.startsWith('/admin') ||
        location.pathname.startsWith('/cart') ||
        location.pathname.startsWith('/checkout');
    if (isHidden) return null;

    const handleClick = () => {
        trackWebsiteEvent('whatsapp_click', { source: 'floating_support_button' });
    };

    const message = encodeURIComponent(
        'Namaste Hridved Support! Mujhe aapke Ayurvedic products, delivery, ya order ke baare mein jankari chahiye.'
    );

    return (
        <a
            href={`https://wa.me/${SUPPORT_WHATSAPP_NUMBER}?text=${message}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleClick}
            aria-label="WhatsApp Customer Support"
            title="WhatsApp Customer Support"
            className="fixed bottom-[84px] lg:bottom-8 left-3.5 sm:left-6 z-40 inline-flex items-center justify-center sm:justify-start gap-2 bg-[#25D366] hover:bg-[#1fb858] text-white w-11 h-11 sm:w-auto sm:h-auto sm:pl-3.5 sm:pr-4 sm:py-3 rounded-full shadow-xl border-2 border-white/90 transition-transform duration-150 hover:scale-105 active:scale-95"
        >
            <MessageCircle size={21} className="fill-current shrink-0" />
            <div className="hidden sm:block text-left leading-tight">
                <span className="block text-[11px] font-black tracking-wide">WhatsApp Support</span>
                <span className="block text-[9px] text-white/90 font-semibold">Instant Order &amp; Help</span>
            </div>
        </a>
    );
};

export default WhatsAppSupportButton;
