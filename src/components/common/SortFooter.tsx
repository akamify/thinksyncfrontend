"use client"

import Link from 'next/link'
import React, { useEffect, useState } from 'react'

const footerLinks = {
    legal: [
        { label: 'Privacy Policy', href: '/privacy' },
        { label: 'Terms of Service', href: '/terms' },
        { label: 'Cookie Policy', href: '/cookies' },
        { label: 'Refund Policy', href: '/refunds' },
    ],
};

const SortFooter = () => {
    const [currentYear, setCurrentYear] = useState<number | null>(null);

    useEffect(() => {
        setCurrentYear(new Date().getFullYear());
    }, []);

    return (
        <footer className="relative w-full overflow-hidden border-t border-slate-100 bg-slate-50/50 py-12 dark:border-slate-900 dark:bg-slate-950/20">
            {/* Background decorative element */}
            <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,#0f172a05_1px,transparent_1px),linear-gradient(to_bottom,#0f172a05_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] dark:bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)]" />

            <div className="mx-auto max-w-7xl px-6">
                <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between lg:gap-12">
                    
                    {/* Left Column: Branding & Copyright */}
                    <div className="flex flex-col items-start gap-4">
                        {/* Elegant Minimalist Badge */}
                        <div className="inline-flex items-center gap-2 rounded-full border border-orange-500/10 bg-orange-500/5 px-3 py-1 text-xs font-medium tracking-wide text-orange-600 dark:text-orange-400">
                            <span className="relative flex h-1.5 w-1.5">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange-400 opacity-75"></span>
                                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-orange-500"></span>
                            </span>
                            Trusted Workspace Marketplace
                        </div>
                        
                        <div className="space-y-1.5">
                            <p className="text-sm font-normal leading-relaxed text-slate-500 dark:text-slate-400">
                                &copy; {currentYear || '2026'} <span className="font-medium text-slate-800 dark:text-slate-200">PARTNERSPLACE VENTURES PRIVATE LIMITED</span>. All rights reserved.
                            </p>
                            <p className="text-xs text-slate-400 dark:text-slate-500">
                                Crafted with precision by <span className="font-medium text-slate-600 dark:text-slate-300 transition-colors hover:text-orange-500">Akamify</span>
                            </p>
                        </div>
                    </div>

                    {/* Right Column: Premium Interactive Links */}
                    <nav className="flex flex-wrap items-center gap-x-6 gap-y-3 md:justify-end">
                        {footerLinks.legal.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className="group relative text-sm font-medium text-slate-500 transition-colors duration-200 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                            >
                                {link.label}
                                {/* Elegant animated slide underline */}
                                <span className="absolute -bottom-1 left-0 h-[1.5px] w-0 bg-orange-500 transition-all duration-300 ease-out group-hover:w-full" />
                            </Link>
                        ))}
                    </nav>

                </div>
            </div>
        </footer>
    )
}

export default SortFooter