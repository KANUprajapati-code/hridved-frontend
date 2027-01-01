import { useLocation } from 'react-router-dom';
import { trackWebsiteEvent } from '../utils/websiteAnalytics';
import { useSiteContent } from '../context/SiteContentContext';

const WhatsAppSupportButton = () => {
    const location = useLocation();
    const { text } = useSiteContent();
    const isHidden =
        location.pathname.startsWith('/admin') ||
        location.pathname.startsWith('/cart') ||
        location.pathname.startsWith('/checkout');
    const isProductPage = location.pathname.startsWith('/product/');
    if (isHidden) return null;

    const handleClick = () => {
        trackWebsiteEvent('whatsapp_click', { source: 'floating_support_button' });
    };

    const message = encodeURIComponent(text('whatsappMessage'));
    const whatsappNumber = text('whatsappNumber').replace(/\D/g, '') || '917990934095';

    return (
        <a
            href={`https://wa.me/${whatsappNumber}?text=${message}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleClick}
            aria-label="WhatsApp Customer Support"
            title="Chat with us on WhatsApp"
            className={`fixed ${isProductPage ? 'bottom-[92px]' : 'bottom-[84px]'} lg:bottom-8 right-3.5 sm:right-6 z-40 w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#25D366] hover:bg-[#1fb858] text-white shadow-xl border-2 border-white/90 flex items-center justify-center transition-transform duration-150 hover:scale-105 active:scale-95`}
        >
            <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 32 32"
                fill="currentColor"
                className="w-6 h-6 sm:w-7 sm:h-7"
                aria-hidden="true"
            >
                <path d="M16.004 2.667C8.64 2.667 2.671 8.636 2.671 16c0 2.356.617 4.655 1.79 6.678L2.667 29.333l6.817-1.787A13.27 13.27 0 0 0 16.004 29.333C23.368 29.333 29.333 23.364 29.333 16c0-7.364-5.965-13.333-13.329-13.333zm7.768 18.855c-.328.922-1.912 1.762-2.64 1.874-.695.107-1.573.151-2.536-.16-.585-.189-1.337-.437-2.299-.852-4.047-1.747-6.69-5.826-6.892-6.095-.202-.27-1.646-2.189-1.646-4.175s1.04-2.963 1.409-3.367c.369-.403.805-.504 1.074-.504.269 0 .538.003.773.014.248.012.581-.094.909.694.328.788 1.119 2.728 1.219 2.927.099.198.166.43.033.699-.133.27-.2.438-.397.67-.199.231-.418.516-.597.693-.199.198-.406.413-.175.811.232.398 1.031 1.701 2.215 2.757 1.522 1.356 2.805 1.776 3.204 1.974.398.199.63.166.862-.099.231-.265.994-1.158 1.259-1.556.265-.397.53-.331.894-.199.364.132 2.317 1.093 2.714 1.292.398.198.663.298.762.463.099.166.099.96-.229 1.882z" />
            </svg>
        </a>
    );
};

export default WhatsAppSupportButton;
