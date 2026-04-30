'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Info, Mail, Phone, ShieldCheck, Sparkles, X } from 'lucide-react';

// --- Utility Functions (Kept Unchanged) ---
const formatNumber = (value) => {
    if (value === null || value === undefined || value === '') return '-';
    const num = Number(value);
    if (Number.isNaN(num)) return String(value);
    return new Intl.NumberFormat('en-IN').format(num);
};

const formatCurrency = (value, currency = 'INR') => {
    if (value === null || value === undefined || value === '') return '-';
    const num = Number(value);
    if (Number.isNaN(num)) return String(value);

    try {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency,
            maximumFractionDigits: 0,
        }).format(num);
    } catch {
        return `₹${formatNumber(num)}`;
    }
};

const formatMonths = (value) => {
    if (value === null || value === undefined || value === '') return '-';
    const num = Number(value);
    if (Number.isNaN(num)) return String(value);
    return `${num} month${num === 1 ? '' : 's'}`;
};

const getFurnishingLabel = (space) => {
    const furnishing = space?.privateOfficeDetails?.furnishing || space?.furnishing || '';
    if (!furnishing) return 'Office space';
    return `${String(furnishing).replace(/_/g, ' ')} office space`;
};

const getTitle = (space) => {
    const label = getFurnishingLabel(space);
    const officeName = space?.name || 'this private office';
    return `${label} at ${officeName}`;
};

const getSubtitle = (space) => {
    const buildingName = space?.buildingInfo?.name || '';
    const floorSize = space?.privateOfficeDetails?.floorSize || space?.totalArea || space?.area || '';
    const floorConfig = space?.privateOfficeDetails?.floorConfiguration || '';
    const grade = space?.privateOfficeDetails?.buildingGrade || '';

    const parts = [
        buildingName ? `Building: ${buildingName}` : '',
        floorSize ? `${formatNumber(floorSize)} sq. ft` : '',
        floorConfig ? `Config: ${floorConfig}` : '',
        grade ? `Grade: ${grade}` : '',
    ].filter(Boolean);

    return parts.join(' · ');
};

const getQuotedPrice = (space) => {
    const rent =
        space?.priceBreakup?.rentPerSqFt ??
        space?.listingPrices?.monthly ??
        space?.listingPrices?.daily ??
        null;

    const currency = space?.priceBreakup?.currency || 'INR';

    return {
        value: rent,
        currency,
        label: `Quoted price${space?.priceBreakup?.isNegotiable ? ' (negotiable)' : ''}`,
    };
};

const getPriceBreakup = (space) => {
    const price = space?.priceBreakup || {};
    const privateDetails = space?.privateOfficeDetails || {};

    return {
        monthlyRental: price.rentPerSqFt,
        monthlyMaintenance: price.maintenancePerSqFt,
        monthlyCharges: price.totalPerSqFt,
        currency: price.currency || 'INR',
        taxesNote: price.excludesTaxes ? '*Exclusive of all taxes' : '*Taxes included',
        securityDeposit: privateDetails.securityDepositMonths,
        lockIn: privateDetails.lockInPeriodMonths,
    };
};

const maskPhone = (phone) => {
    if (!phone) return '';
    const digits = String(phone).replace(/\D/g, '');
    if (digits.length < 4) return phone;
    return `+91-${digits.slice(0, 3)}*****${digits.slice(-2)}`;
};

const getInitials = (name) => {
    if (!name) return 'TS';
    const parts = String(name).trim().split(/\s+/).filter(Boolean);
    const first = parts[0]?.[0] || 'T';
    const second = parts[1]?.[0] || 'S';
    return `${first}${second}`.toUpperCase();
};

function MetaRow({ label, value }) {
    return (
        <div className="flex items-center justify-between gap-3 text-[12px] sm:text-[13px]">
            <span className="text-slate-600">{label}</span>
            <span className="font-medium text-slate-900">{value || '-'}</span>
        </div>
    );
}

// --- Price Popover (Kept Unchanged) ---
function PriceBreakupPopover({ space, anchorRef, open, onClose }) {
    const [pos, setPos] = useState(null);

    useEffect(() => {
        if (!open || !anchorRef?.current) return;

        const updatePosition = () => {
            const rect = anchorRef.current.getBoundingClientRect();
            const width = Math.min(560, window.innerWidth - 32);
            const preferredLeft = rect.left - 24;
            const maxLeft = window.innerWidth - width - 16;
            const left = Math.min(Math.max(16, preferredLeft), Math.max(16, maxLeft));

            setPos({
                top: Math.round(rect.bottom + 12),
                left: Math.round(left),
                width: Math.round(width),
            });
        };

        updatePosition();
        window.addEventListener('scroll', updatePosition, true);
        window.addEventListener('resize', updatePosition);

        return () => {
            window.removeEventListener('scroll', updatePosition, true);
            window.removeEventListener('resize', updatePosition);
        };
    }, [open, anchorRef]);

    if (!open || !pos || typeof document === 'undefined') return null;
    const breakup = getPriceBreakup(space);

    return createPortal(
        <div
            className="fixed z-[9999]"
            style={{
                top: `${pos.top}px`,
                left: `${pos.left}px`,
                width: `${pos.width}px`,
                maxWidth: 'calc(100vw - 32px)',
            }}
            onMouseLeave={onClose}
        >
            <div className="rounded-[18px] border border-slate-200 bg-white shadow-[0_18px_50px_rgba(15,23,42,0.18)]">
                <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
                    <h4 className="text-[15px] font-medium text-slate-900">Price breakup</h4>
                    <button
                        type="button"
                        onClick={onClose}
                        className="grid h-7 w-7 place-items-center rounded-full text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>
                <div className="px-4 py-3">
                    <div className="space-y-2.5">
                        <MetaRow label="Monthly Rental (per sq.ft.)" value={formatCurrency(breakup.monthlyRental, breakup.currency)} />
                        <MetaRow label="Monthly maintenance (per sq.ft.)" value={formatCurrency(breakup.monthlyMaintenance, breakup.currency)} />
                        <div className="pt-1">
                            <div className="flex items-end justify-between gap-3">
                                <span className="text-[14px] font-medium text-slate-900">Monthly Charges (per sq.ft.)</span>
                                <span className="text-[14px] font-semibold text-slate-900">{formatCurrency(breakup.monthlyCharges, breakup.currency)}</span>
                            </div>
                            <p className="mt-1 text-right text-[11px] text-slate-600">{breakup.taxesNote}</p>
                        </div>
                    </div>
                    <div className="mt-4 rounded-[16px] bg-slate-100 px-3 py-3">
                        <p className="text-[14px] font-medium text-slate-900">Security &amp; Lock-in</p>
                        <div className="mt-2 grid gap-1.5">
                            <MetaRow label="Security deposit (One time)" value={formatMonths(breakup.securityDeposit)} />
                            <MetaRow label="Minimum Lock-in" value={formatMonths(breakup.lockIn)} />
                        </div>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
}
    
// --- Main Component ---
export default function PrivateOfficeEnquiry({ space, onEnquire, onSiteVisit, mobile = false }) {
    const [showPriceBreakup, setShowPriceBreakup] = useState(false);
    const infoButtonRef = useRef(null);

    const contactName = space?.contact?.managerName || space?.contact?.name || space?.ownerName || 'Space Team';
    const phone = space?.contact?.managerPhone || space?.contact?.phone || '';
    const email = space?.contact?.managerEmail || space?.contact?.email || '';

    const subject = encodeURIComponent(`Enquiry for ${space?.name || 'Private Office'}`);
    const body = encodeURIComponent(`Hi,\n\nI am interested in ${space?.name || 'this private office'}.\nPlease share more details.\n\nThanks`);

    const title = useMemo(() => getTitle(space), [space]);
    const subtitle = useMemo(() => getSubtitle(space), [space]);
    const quotedPrice = useMemo(() => getQuotedPrice(space), [space]);

    const handleEnquire = () => {
        if (typeof onEnquire === 'function') return onEnquire();
        if (email) return window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
        if (phone) window.location.href = `tel:${phone}`;
    };

    const handleSiteVisit = () => {
        if (typeof onSiteVisit === 'function') return onSiteVisit();
        if (phone) return window.location.href = `tel:${phone}`;
        if (email) window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
    };

    return (
        <aside
            className={[
                'w-full min-w-0 flex flex-col gap-5 mt-5',
                mobile ? 'rounded-t-[28px] bg-white pt-4' : 'rounded-[24px] border border-slate-200 bg-white shadow-sm p-5',
            ].join(' ')}
        >
            {/* Header: Best Price Tag & Title */}
            <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 mb-3">
                    <Sparkles className="h-3.5 w-3.5" />
                    Best price guaranteed - Save up to 10%
                </div>

                <h2 className="text-[18px] font-bold tracking-tight text-slate-900 leading-snug">
                    {title}
                </h2>
                {subtitle && (
                    <p className="mt-1 text-[13px] text-slate-500">
                        {subtitle}
                    </p>
                )}
            </div>

            {/* Price Display */}
            <div className="flex flex-col gap-1">
                <div className="flex items-baseline gap-1.5">
                    <span className="text-[26px] font-bold tracking-tight text-slate-900">
                        {formatCurrency(quotedPrice.value, quotedPrice.currency)}
                    </span>
                    <span className="text-[13px] font-medium text-slate-500">/ sq.ft. / month</span>

                    <div
                        ref={infoButtonRef}
                        className="relative ml-1 inline-flex shrink-0 cursor-pointer"
                        onMouseEnter={() => setShowPriceBreakup(true)}
                        onMouseLeave={() => setShowPriceBreakup(false)}
                        onClick={() => setShowPriceBreakup((v) => !v)}
                    >
                        <Info className="h-4 w-4 text-slate-400 hover:text-slate-700 transition" />
                        <PriceBreakupPopover
                            space={space}
                            anchorRef={infoButtonRef}
                            open={showPriceBreakup}
                            onClose={() => setShowPriceBreakup(false)}
                        />
                    </div>
                </div>
                <span className="text-[12px] text-slate-500">{quotedPrice.label}</span>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-3">
                <button
                    type="button"
                    onClick={handleEnquire}
                    className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-4 py-3 text-[14px] font-semibold text-white transition hover:bg-indigo-700 shadow-sm"
                >
                    Get quote
                </button>
                <button
                    type="button"
                    onClick={handleSiteVisit}
                    className="inline-flex items-center justify-center rounded-xl border border-indigo-200 bg-indigo-50/50 px-4 py-3 text-[14px] font-semibold text-indigo-700 transition hover:bg-indigo-50"
                >
                    Book tour
                </button>
            </div>

            <hr className="border-slate-100" />

            {/* Compact Consultant Profile */}
            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3 border border-slate-100">
                <div className="flex items-center gap-3 min-w-0">
                    {/* Avatar - Initial ya Image */}
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-indigo-100 text-[13px] font-bold text-indigo-700">
                        {space?.contact?.managerImage ? (
                            <img src={space.contact.managerImage} alt={contactName} className="h-full w-full object-cover" />
                        ) : (
                            getInitials(contactName)
                        )}
                    </div>

                    {/* Profile Details (Name & Masked Phone) */}
                    <div className="min-w-0">
                        <p className="truncate text-[14px] font-bold text-slate-900 leading-tight">
                            {contactName}
                        </p>
                        {/* Phone number partial show ho raha hai yahan */}
                        <p className="text-[11px] font-medium text-slate-500 mt-0.5">
                            {phone ? maskPhone(phone) : '+91-987*****10'}
                        </p>
                        <div className="mt-1 flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 w-fit px-1.5 py-0.5 rounded-md">
                            <ShieldCheck className="h-3 w-3" />
                            Verified Consultant
                        </div>
                    </div>
                </div>

                {/* Quick Action Icons */}
                <div className="flex gap-1.5">
                    {phone && (
                        <a
                            href={`tel:${phone}`}
                            className="p-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-indigo-600 hover:border-indigo-200 hover:bg-indigo-50/50 transition-all shadow-sm"
                            title="Call Consultant"
                        >
                            <Phone className="h-4 w-4" />
                        </a>
                    )}
                    {email && (
                        <a
                            href={`mailto:${email}`}
                            className="p-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-indigo-600 hover:border-indigo-200 hover:bg-indigo-50/50 transition-all shadow-sm"
                            title="Email Consultant"
                        >
                            <Mail className="h-4 w-4" />
                        </a>
                    )}
                </div>
            </div>

            {/* Compact Checklist */}
            <div className="grid grid-cols-2 gap-y-2 gap-x-4">
                {[
                    'Guidance on location',
                    'Curated space tours',
                    'Design assistance',
                    'End-to-end support'
                ].map((item, i) => (
                    <p key={i} className="flex items-center gap-2 text-[12px] font-medium text-slate-600">
                        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[10px] text-slate-900 font-bold">
                            ✓
                        </span>
                        <span className="truncate">{item}</span>
                    </p>
                ))}
            </div>
        </aside>
    );
}