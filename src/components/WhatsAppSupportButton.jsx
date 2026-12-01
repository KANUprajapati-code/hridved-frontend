import { useLocation } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { trackWebsiteEvent } from '../utils/websiteAnalytics';

const SUPPORT_WHATSAPP_NUMBER = '917990934095';

const WhatsAppSupportButton = () => {
    const location = useLocation();
    const isHidden = location.pathname.startsWith('/admin');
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
            className="fixed bottom-24 lg:bottom-8 left-4 sm:left-6 z-40 inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#1fb858] text-white pl-3.5 pr-4 py-2.5 sm:py-3 rounded-full shadow-2xl border-2 border-white/80 transition-transform duration-150 hover:scale-105 active:scale-95"
        >
            <MessageCircle size={20} className="fill-current shrink-0" />
            <div className="text-left leading-tight">
                <span className="block text-[11px] font-black tracking-wide">WhatsApp Support</span>
                <span className="hidden sm:block text-[9px] text-white/90 font-semibold">Instant Order &amp; Help</span>
            </div>
        </a>
    );
};

export default WhatsAppSupportButton;
