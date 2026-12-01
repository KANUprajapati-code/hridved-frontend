import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Check, MapPin, CreditCard, CheckCircle2 } from 'lucide-react';
import { useCheckout } from '../context/CheckoutContext';

export default function CheckoutStepIndicator({ activeStep }) {
    const { checkoutData } = useCheckout();
    const navigate = useNavigate();

    // Map legacy 4-step values cleanly onto a 3-milestone Amazon/Flipkart style bar
    const rawStep = activeStep || checkoutData.currentStep || 1;
    const normalizedStep = rawStep >= 4 ? 3 : rawStep === 3 ? 2 : rawStep;

    const steps = [
        { number: 1, label: 'Address', path: '/checkout/address', icon: MapPin },
        { number: 2, label: 'Review & Pay', path: '/checkout/payment', icon: CreditCard },
        { number: 3, label: 'Confirmed', path: '/checkout/success', icon: CheckCircle2 },
    ];

    return (
        <div className="w-full bg-white border border-stone-200/80 rounded-2xl shadow-2xs mb-5 px-4 sm:px-6 py-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                {/* Progress Steps */}
                <div className="flex items-center flex-1 max-w-xl">
                    {steps.map((step, index) => {
                        const isCompleted = normalizedStep > step.number;
                        const isCurrent = normalizedStep === step.number;
                        const StepIcon = step.icon;
                        const canNavigate = isCompleted && step.number < 3;

                        return (
                            <React.Fragment key={step.label}>
                                <button
                                    type="button"
                                    disabled={!canNavigate}
                                    onClick={() => canNavigate && navigate(step.path)}
                                    className={`flex items-center gap-2 shrink-0 ${canNavigate ? 'cursor-pointer hover:opacity-80' : 'cursor-default'}`}
                                >
                                    <span
                                        className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs font-black transition-all ${
                                            isCompleted
                                                ? 'bg-emerald-700 text-white shadow-xs'
                                                : isCurrent
                                                ? 'bg-[#053807] text-white ring-4 ring-emerald-700/15 shadow-sm'
                                                : 'bg-stone-100 text-stone-400 border border-stone-200'
                                        }`}
                                    >
                                        {isCompleted ? <Check size={14} strokeWidth={3} /> : <StepIcon size={14} />}
                                    </span>
                                    <span
                                        className={`text-xs sm:text-sm font-bold whitespace-nowrap ${
                                            isCompleted || isCurrent ? 'text-[#053807]' : 'text-stone-400'
                                        }`}
                                    >
                                        {step.label}
                                    </span>
                                </button>

                                {index < steps.length - 1 && (
                                    <div className="flex-1 mx-2 sm:mx-3 h-1 rounded-full bg-stone-200 overflow-hidden min-w-[20px]">
                                        <div
                                            className={`h-full transition-all duration-300 ${
                                                isCompleted ? 'w-full bg-emerald-700' : isCurrent ? 'w-1/2 bg-emerald-500/40' : 'w-0'
                                            }`}
                                        />
                                    </div>
                                )}
                            </React.Fragment>
                        );
                    })}
                </div>

                {/* Amazon/Flipkart-Style Trust Assurance Pill */}
                <div className="hidden sm:flex items-center gap-1.5 bg-emerald-50 border border-emerald-200/80 text-emerald-900 px-3 py-1.5 rounded-full text-[11px] font-bold shrink-0">
                    <ShieldCheck size={14} className="text-emerald-700" />
                    <span>100% Safe &amp; Secure Payments</span>
                </div>
            </div>
        </div>
    );
}
