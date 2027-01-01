import { Facebook, Instagram, Twitter, Mail, Phone, MapPin } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useSiteContent } from '../context/SiteContentContext';

const PaymentStrip = () => (
    <div className="container mx-auto mt-8 border-t border-white/10 px-4 sm:px-6 pt-4 text-xs text-white/70 flex flex-wrap items-center justify-center gap-2">
        <span className="mr-2">100% Secure Payments:</span>
        {['UPI / GPay / PhonePe', 'VISA', 'Mastercard', 'RuPay', 'Paytm', 'NetBanking', 'Cash on Delivery'].map((label) => (
            <span key={label} className="rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-primary">{label}</span>
        ))}
        <span className="ml-2 text-secondary">256-Bit SSL Encrypted Checkout</span>
    </div>
);

const Footer = () => {
    const location = useLocation();
    const isHome = location.pathname === '/';
    const { text } = useSiteContent();
    const phone1Digits = text('footerPhone1').replace(/\D/g, '');
    const phone2Digits = text('footerPhone2').replace(/\D/g, '');

    if (!isHome) {
        return (
            <footer className="relative z-20 bg-primary text-white pt-12 sm:pt-16 pb-10 lg:pb-8 border-t border-white/5 overflow-hidden">
                <div className="container mx-auto grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-10 px-4 sm:px-6">
                    <div className="col-span-2 lg:col-span-1 space-y-6">
                        <img src="/logo-asset4.png" alt="HRIDVED AYURVEDA" className="h-14 w-auto object-contain" />
                        <p className="text-gray-300 text-sm font-light leading-relaxed">
                            {text('footerAddress')}
                        </p>
                        <p className="text-sm text-white/80 leading-relaxed">{text('footerPromise')}</p>
                        <div className="flex space-x-3 pt-2">
                            <a
                                href={text('facebookUrl')}
                                target="_blank"
                                rel="noreferrer"
                                aria-label="HRIDVED on Facebook"
                                className="w-10 h-10 bg-black/20 hover:bg-black/40 text-white rounded-xl flex items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-secondary"
                            >
                                <Facebook size={18} />
                            </a>
                            <a
                                href={text('instagramUrl')}
                                target="_blank"
                                rel="noreferrer"
                                aria-label="HRIDVED on Instagram"
                                className="w-10 h-10 bg-black/20 hover:bg-black/40 text-white rounded-xl flex items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-secondary"
                            >
                                <Instagram size={18} />
                            </a>
                            <a
                                href={text('twitterUrl')}
                                target="_blank"
                                rel="noreferrer"
                                aria-label="HRIDVED on Twitter"
                                className="w-10 h-10 bg-black/20 hover:bg-black/40 text-white rounded-xl flex items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-secondary"
                            >
                                <Twitter size={18} />
                            </a>
                        </div>
                    </div>

                    <div>
                        <h3 className="text-sm font-black uppercase tracking-wider text-secondary mb-6 relative">
                            Formulations
                            <span className="absolute bottom-[-8px] left-0 w-8 h-0.5 bg-secondary"></span>
                        </h3>
                        <nav aria-label="Footer Formulation Links">
                            <ul className="space-y-3 text-sm">
                                <li className="flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 bg-gray-500 rounded-full" aria-hidden="true"></span>
                                    <Link to="/shop" className="text-gray-300 hover:text-secondary transition-colors">Immunity</Link>
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 bg-gray-500 rounded-full" aria-hidden="true"></span>
                                    <Link to="/category/hair-care" className="text-gray-300 hover:text-secondary transition-colors">Hair Care</Link>
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 bg-gray-500 rounded-full" aria-hidden="true"></span>
                                    <Link to="/category/child-care" className="text-gray-300 hover:text-secondary transition-colors">Personal Care</Link>
                                </li>
                            </ul>
                        </nav>
                    </div>

                    <div>
                        <h3 className="text-sm font-black uppercase tracking-wider text-secondary mb-6 relative">
                            Care & Support
                            <span className="absolute bottom-[-8px] left-0 w-8 h-0.5 bg-secondary"></span>
                        </h3>
                        <nav aria-label="Footer Care and Support Links">
                            <ul className="space-y-3 text-sm">
                                <li className="flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 bg-gray-500 rounded-full" aria-hidden="true"></span>
                                    <Link to="/contact" className="text-gray-300 hover:text-secondary transition-colors">Vaidya Consultation</Link>
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 bg-gray-500 rounded-full" aria-hidden="true"></span>
                                    <Link to="/track-order" className="text-gray-300 hover:text-secondary transition-colors">Track Order</Link>
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 bg-gray-500 rounded-full" aria-hidden="true"></span>
                                    <Link to="/privacy" className="text-gray-300 hover:text-secondary transition-colors">Privacy & Terms</Link>
                                </li>
                            </ul>
                        </nav>
                    </div>

                    <div className="col-span-2 lg:col-span-1">
                        <h3 className="text-sm font-black uppercase tracking-wider text-secondary mb-6 relative">
                            {text('footerContact')}
                            <span className="absolute bottom-[-8px] left-0 w-8 h-0.5 bg-secondary"></span>
                        </h3>
                        <div className="space-y-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-black/25 rounded-xl flex items-center justify-center text-secondary flex-shrink-0" aria-hidden="true">
                                    <Phone size={18} />
                                </div>
                                <div>
                                    <p className="text-[9px] text-gray-400 uppercase font-bold tracking-wider leading-none mb-1">Phone & WhatsApp</p>
                                    <div className="flex flex-col gap-0.5">
                                        <a
                                            href={`https://wa.me/${phone1Digits}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-xs font-bold text-gray-200 hover:text-secondary transition-colors"
                                        >
                                            {text('footerPhone1')}
                                        </a>
                                        <a
                                            href={`tel:+${phone2Digits}`}
                                            className="text-xs font-medium text-gray-300 hover:text-secondary transition-colors"
                                        >
                                            {text('footerPhone2')}
                                        </a>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-black/25 rounded-xl flex items-center justify-center text-secondary flex-shrink-0" aria-hidden="true">
                                    <Mail size={18} />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-[9px] text-gray-400 uppercase font-bold tracking-wider leading-none mb-1">Email</p>
                                    <a
                                        href={`mailto:${text('footerEmail')}`}
                                        className="text-xs font-bold text-gray-200 hover:text-secondary transition-colors break-all sm:break-normal"
                                    >
                                        {text('footerEmail')}
                                    </a>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <div className="w-10 h-10 bg-black/25 rounded-xl flex items-center justify-center text-secondary flex-shrink-0" aria-hidden="true">
                                    <MapPin size={18} />
                                </div>
                                <div>
                                    <p className="text-[9px] text-gray-400 uppercase font-bold tracking-wider leading-none mb-1">Address</p>
                                    <p className="text-xs font-bold text-gray-200 leading-tight">HRIDVED AYURVEDA, 1st Floor, Girishbhai Hospital Complex, Ahmedabad-Himatnagar Highway, Approach Road, Prantij, Gujarat - 383205</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <PaymentStrip />

                <div className="border-t border-white/5 mt-8 pt-6 text-center text-xs text-gray-400 tracking-wide">
                    <p>&copy; {new Date().getFullYear()} {text('footerCopyright')}</p>
                </div>
            </footer>
        );
    }

    return (
        <footer className="bg-primary text-white pt-12 sm:pt-16 pb-10 lg:pb-8 border-t border-white/5 overflow-hidden">
            <div className="container mx-auto grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-10 px-4 sm:px-6">
                
                {/* About & Socials */}
                <div className="col-span-2 lg:col-span-1 space-y-6">
                    <img src="/logo-asset4.png" alt="HRIDVED AYURVEDA" className="h-14 w-auto object-contain" />
                    <p className="text-gray-300 text-sm font-light leading-relaxed">
                        {text('footerBlurb')}
                    </p>
                    <div className="flex space-x-3 pt-2">
                        <a 
                            href={text('facebookUrl')} 
                            target="_blank" 
                            rel="noreferrer" 
                            aria-label="HRIDVED on Facebook"
                            className="w-10 h-10 bg-black/20 hover:bg-black/40 text-white rounded-xl flex items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-secondary"
                        >
                            <Facebook size={18} />
                        </a>
                        <a 
                            href={text('instagramUrl')} 
                            target="_blank" 
                            rel="noreferrer" 
                            aria-label="HRIDVED on Instagram"
                            className="w-10 h-10 bg-black/20 hover:bg-black/40 text-white rounded-xl flex items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-secondary"
                        >
                            <Instagram size={18} />
                        </a>
                        <a 
                            href={text('twitterUrl')} 
                            target="_blank" 
                            rel="noreferrer" 
                            aria-label="HRIDVED on Twitter"
                            className="w-10 h-10 bg-black/20 hover:bg-black/40 text-white rounded-xl flex items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-secondary"
                        >
                            <Twitter size={18} />
                        </a>
                    </div>
                </div>

                {/* Quick Links */}
                <div>
                    <h3 className="text-sm font-black uppercase tracking-wider text-secondary mb-6 relative">
                        {text('footerQuickLinks')}
                        <span className="absolute bottom-[-8px] left-0 w-8 h-0.5 bg-secondary"></span>
                    </h3>
                    <nav aria-label="Footer Quick Links">
                        <ul className="space-y-3 text-sm">
                            <li className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 bg-gray-500 rounded-full" aria-hidden="true"></span>
                                <Link to="/" className="text-gray-300 hover:text-secondary transition-colors">Home</Link>
                            </li>
                            <li className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 bg-gray-500 rounded-full" aria-hidden="true"></span>
                                <Link to="/shop" className="text-gray-300 hover:text-secondary transition-colors">Shop</Link>
                            </li>
                            <li className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 bg-gray-500 rounded-full" aria-hidden="true"></span>
                                <Link to="/blogs" className="text-gray-300 hover:text-secondary transition-colors">Blog</Link>
                            </li>
                            <li className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 bg-gray-500 rounded-full" aria-hidden="true"></span>
                                <Link to="/about" className="text-gray-300 hover:text-secondary transition-colors">About us</Link>
                            </li>
                        </ul>
                    </nav>
                </div>

                {/* Support & Legal Links */}
                <div>
                    <h3 className="text-sm font-black uppercase tracking-wider text-secondary mb-6 relative">
                        {text('footerSupport')}
                        <span className="absolute bottom-[-8px] left-0 w-8 h-0.5 bg-secondary"></span>
                    </h3>
                    <nav aria-label="Footer Support and Legal Links">
                        <ul className="space-y-3 text-sm">
                            <li className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 bg-gray-500 rounded-full" aria-hidden="true"></span>
                                <Link to="/contact" className="text-gray-300 hover:text-secondary transition-colors">Contact Us</Link>
                            </li>
                            <li className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 bg-gray-500 rounded-full" aria-hidden="true"></span>
                                <Link to="/privacy" className="text-gray-300 hover:text-secondary transition-colors">Privacy Policy</Link>
                            </li>
                            <li className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 bg-gray-500 rounded-full" aria-hidden="true"></span>
                                <Link to="/terms" className="text-gray-300 hover:text-secondary transition-colors">Terms & Conditions</Link>
                            </li>
                            <li className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 bg-gray-500 rounded-full" aria-hidden="true"></span>
                                <Link to="/return-policy" className="text-gray-300 hover:text-secondary transition-colors">Returns & Refunds</Link>
                            </li>
                            <li className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 bg-gray-500 rounded-full" aria-hidden="true"></span>
                                <Link to="/shipping-policy" className="text-gray-300 hover:text-secondary transition-colors">Shipping Policy</Link>
                            </li>
                            <li className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 bg-gray-500 rounded-full" aria-hidden="true"></span>
                                <Link to="/track-order" className="text-gray-300 hover:text-secondary transition-colors">Track Order</Link>
                            </li>
                            <li className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 bg-gray-500 rounded-full" aria-hidden="true"></span>
                                <Link to="/opt-out" className="text-gray-300 hover:text-secondary transition-colors">Communication Preferences</Link>
                            </li>
                        </ul>
                    </nav>
                </div>

                {/* Get in Touch Section */}
                <div className="col-span-2 lg:col-span-1">
                    <h3 className="text-sm font-black uppercase tracking-wider text-secondary mb-6 relative">
                        {text('footerContact')}
                        <span className="absolute bottom-[-8px] left-0 w-8 h-0.5 bg-secondary"></span>
                    </h3>
                    
                    <div className="space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-black/25 rounded-xl flex items-center justify-center text-secondary flex-shrink-0" aria-hidden="true">
                                <Phone size={18} />
                            </div>
                            <div>
                                <p className="text-[9px] text-gray-400 uppercase font-bold tracking-wider leading-none mb-1">Phone & WhatsApp</p>
                                <div className="flex flex-col gap-0.5">
                                    <a 
                                        href={`https://wa.me/${phone1Digits}`} 
                                        target="_blank" 
                                        rel="noopener noreferrer" 
                                        className="text-xs font-bold text-gray-200 hover:text-secondary transition-colors"
                                    >
                                        {text('footerPhone1')}
                                    </a>
                                    <a 
                                        href={`tel:+${phone2Digits}`} 
                                        className="text-xs font-medium text-gray-300 hover:text-secondary transition-colors"
                                    >
                                        {text('footerPhone2')}
                                    </a>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-black/25 rounded-xl flex items-center justify-center text-secondary flex-shrink-0" aria-hidden="true">
                                <Mail size={18} />
                            </div>
                            <div className="min-w-0">
                                <p className="text-[9px] text-gray-400 uppercase font-bold tracking-wider leading-none mb-1">Email</p>
                                <a 
                                    href={`mailto:${text('footerEmail')}`}
                                    className="text-xs font-bold text-gray-200 hover:text-secondary transition-colors break-all sm:break-normal"
                                >
                                    {text('footerEmail')}
                                </a>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <div className="w-10 h-10 bg-black/25 rounded-xl flex items-center justify-center text-secondary flex-shrink-0" aria-hidden="true">
                                <MapPin size={18} />
                            </div>
                            <div>
                                <p className="text-[9px] text-gray-400 uppercase font-bold tracking-wider leading-none mb-1">Address</p>
                                <p className="text-xs font-bold text-gray-200 leading-tight">HRIDVED AYURVEDA, 1st Floor, Girishbhai Hospital Complex, Ahmedabad-Himatnagar Highway, Approach Road, Prantij, Gujarat - 383205</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Copyright Note */}
            <div className="border-t border-white/5 mt-12 pt-6 text-center text-xs text-gray-400 tracking-wide">
                <p>&copy; {new Date().getFullYear()} {text('footerCopyright')}</p>
            </div>
        </footer>
    );
};

export default Footer;
