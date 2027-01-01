import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../utils/api';
import { SITE_COPY_DEFAULTS, parseSiteCopy } from '../utils/siteCopy';

const SiteContentContext = createContext({
    content: {},
    copy: SITE_COPY_DEFAULTS,
    loading: true,
    refresh: async () => {},
    text: (key) => SITE_COPY_DEFAULTS[key] || '',
});

export const SiteContentProvider = ({ children }) => {
    const [content, setContent] = useState({});
    const [copy, setCopy] = useState(SITE_COPY_DEFAULTS);
    const [loading, setLoading] = useState(true);

    const refresh = useCallback(async () => {
        try {
            const { data } = await api.get(`/content?t=${Date.now()}`);
            setContent(data || {});
            setCopy(parseSiteCopy(data || {}));
        } catch (error) {
            console.error('Failed to load website content', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        refresh();
    }, [refresh]);

    const value = useMemo(() => ({
        content,
        copy,
        loading,
        refresh,
        text: (key) => copy[key] || SITE_COPY_DEFAULTS[key] || '',
    }), [content, copy, loading, refresh]);

    return (
        <SiteContentContext.Provider value={value}>
            {children}
        </SiteContentContext.Provider>
    );
};

export const useSiteContent = () => useContext(SiteContentContext);
