import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { mountStorefrontVue } from '../vue/storefrontVue';

const VueMotionHost = () => {
    const hostRef = useRef(null);
    const location = useLocation();
    const isHome = location.pathname === '/';

    useEffect(() => {
        if (isHome || !hostRef.current) return undefined;
        const app = mountStorefrontVue(hostRef.current);
        return () => {
            app.unmount();
        };
    }, [isHome, location.pathname]);

    if (isHome) return null;

    return <div ref={hostRef} className="pointer-events-none fixed inset-x-0 top-0 z-[70]" />;
};

export default VueMotionHost;
