import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import MobileNavigation from './MobileNavigation';
import CartDrawer from './CartDrawer';
import SuvarnaprashanOfferModal from './SuvarnaprashanOfferModal';
import WhatsAppSupportButton from './WhatsAppSupportButton';
import StorefrontMotion from './StorefrontMotion';
import VueMotionHost from './VueMotionHost';
import { motion } from 'framer-motion';

const MainLayout = () => {
    const location = useLocation();
    const isHome = location.pathname === '/';
    const isProductPage = location.pathname.startsWith('/product/');

    return (
        <div className={`relative flex flex-col min-h-screen font-sans bg-background overflow-x-clip ${isProductPage ? 'pb-24 lg:pb-0' : 'pb-20 lg:pb-0'} ${isHome ? '' : 'storefront-redesign'}`}>
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[200] focus:bg-secondary focus:text-primary focus:px-4 focus:py-2 focus:rounded-xl focus:font-black focus:shadow-2xl focus:outline-none focus:ring-2 focus:ring-primary"
            >
                Skip to main content
            </a>

            {!isHome && <StorefrontMotion />}
            {!isHome && <VueMotionHost />}
            <Header />
            <motion.main
                id="main-content"
                tabIndex="-1"
                key={location.pathname}
                initial={isHome ? false : { opacity: 0, y: 16 }}
                animate={isHome ? undefined : { opacity: 1, y: 0 }}
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10 flex-grow focus:outline-none"
            >
                <Outlet />
            </motion.main>
            <MobileNavigation />
            <Footer />
            <CartDrawer />
            <WhatsAppSupportButton />
            <SuvarnaprashanOfferModal />
        </div>
    );
};

export default MainLayout;
