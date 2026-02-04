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
        <div>
            <div className=" py-6 px-4 border-t border-border  ">
                <div className="flex flex-col items-center justify-between gap-3 sm:gap-4 md:flex-row">
                    <p className="font-caption text-xs text-muted-foreground sm:text-sm">
                        © {currentYear || '2026'} PARTNERSPLACE VENTURES PRIVATE LIMITED All rights reserved.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
                        {footerLinks.legal.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className="font-caption text-xs text-muted-foreground transition-smooth hover:text-primary sm:text-sm"
                            >
                                {link.label}
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default SortFooter