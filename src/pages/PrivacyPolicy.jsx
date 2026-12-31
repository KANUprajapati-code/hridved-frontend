import React from 'react';
import { Shield, Lock, Eye, FileText } from 'lucide-react';

const PrivacyPolicy = () => {
    return (
        <div className="min-h-screen bg-background pb-12">
            {/* Header */}
            <div className="container mx-auto px-4 pt-10 pb-4 max-w-4xl">
                <div className="flex flex-wrap gap-2 mb-4">
                    <span className="rounded-full bg-[#F5F2EB] px-3 py-1 text-xs font-semibold text-primary">Your Trust & Data Privacy</span>
                    <span className="rounded-full bg-[#F4E3B2] px-3 py-1 text-xs font-semibold text-[#3B2A03]">Prantij Clinic • AYUSH GMP</span>
                </div>
                <h1 className="text-4xl md:text-5xl font-display text-[#111827] mb-3">Privacy Policy</h1>
                <p className="text-gray-600">Last updated: {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
                    <div className="rounded-2xl border border-[#E6E1D5] bg-white p-5"><Lock className="text-primary mb-3" size={20} /><h2 className="text-lg mb-2">Encrypted Payments</h2><p className="text-sm text-gray-600">UPI, card, and netbanking stay on 256-bit SSL checkout.</p></div>
                    <div className="rounded-2xl border border-[#E6E1D5] bg-white p-5"><Shield className="text-primary mb-3" size={20} /><h2 className="text-lg mb-2">Confidential Vaidya Notes</h2><p className="text-sm text-gray-600">Health concerns shared with Vaidya consultations stay confidential.</p></div>
                    <div className="rounded-2xl border border-[#E6E1D5] bg-white p-5"><Eye className="text-primary mb-3" size={20} /><h2 className="text-lg mb-2">Zero Data Selling</h2><p className="text-sm text-gray-600">We never sell, rent, or trade family wellness preferences.</p></div>
                </div>
            </div>

            <div className="container mx-auto px-4 py-8">
                <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-sm border border-[#E6E1D5] p-8 md:p-12">

                    <div className="prose prose-lg text-gray-600 max-w-none">
                        <p className="lead text-xl text-gray-700 font-medium mb-8">
                            At HRIDVED AYURVEDA, we are committed to protecting your privacy and ensuring the security of your personal information. This Privacy Policy outlines how we collect, use, and safeguard your data when you visit our website or purchase our Ayurvedic products.
                        </p>

                        <div className="mb-8">
                            <div className="flex items-center gap-3 text-primary mb-4">
                                <Eye size={28} />
                                <h2 className="text-2xl font-serif font-bold m-0">1. Information We Collect</h2>
                            </div>
                            <p>We collect information that you provide securely to us, such as:</p>
                            <ul className="list-disc pl-6 space-y-2 mt-2">
                                <li>Personal identification information (Name, email address, phone number, etc.)</li>
                                <li>Shipping and billing addresses.</li>
                                <li>Payment information (processed securely through our payment partners).</li>
                                <li>Order history and preferences.</li>
                            </ul>
                        </div>

                        <div className="mb-8">
                            <div className="flex items-center gap-3 text-primary mb-4">
                                <FileText size={28} />
                                <h2 className="text-2xl font-serif font-bold m-0">2. How We Use Your Information</h2>
                            </div>
                            <p>We use your data to:</p>
                            <ul className="list-disc pl-6 space-y-2 mt-2">
                                <li>Process and fulfill your orders.</li>
                                <li>Communicate with you regarding your order status.</li>
                                <li>Send you promotional emails and newsletters (only if subscribed).</li>
                                <li>Improve our website and customer service.</li>
                            </ul>
                        </div>

                        <div className="mb-8">
                            <div className="flex items-center gap-3 text-primary mb-4">
                                <Shield size={28} />
                                <h2 className="text-2xl font-serif font-bold m-0">3. Data Protection</h2>
                            </div>
                            <p>
                                We implement a variety of security measures to maintain the safety of your personal information. Your personal data is contained behind secured networks and is only accessible by a limited number of persons who have special access rights to such systems.
                            </p>
                        </div>

                        <div className="mb-8">
                            <div className="flex items-center gap-3 text-primary mb-4">
                                <Lock size={28} />
                                <h2 className="text-2xl font-serif font-bold m-0">4. Third-Party Disclosure</h2>
                            </div>
                            <p>
                                We do not sell, trade, or otherwise transfer to outside parties your Personally Identifiable Information unless we provide users with advance notice. This does not include website hosting partners and other parties who assist us in operating our website, conducting our business, or serving our users, so long as those parties agree to keep this information confidential.
                            </p>
                        </div>

                        <div className="mt-12 pt-8 border-t border-gray-100">
                            <h3 className="text-xl font-bold text-gray-800 mb-2">Contact Us</h3>
                            <p>
                                If there are any questions regarding this privacy policy, you may contact us using the information below:
                            </p>
                            <p className="mt-2 text-primary font-bold">hridved.customercare@gmail.com</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PrivacyPolicy;
