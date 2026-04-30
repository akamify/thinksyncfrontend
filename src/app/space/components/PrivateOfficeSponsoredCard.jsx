"use client"
import { Sparkles } from 'lucide-react'
import React from 'react'

const PrivateOfficeSponsoredCard = () => {
    return (
        <section className="rounded-[28px] border border-emerald-100 bg-gradient-to-r from-emerald-50 via-white to-emerald-50 p-5 shadow-sm">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-semibold text-emerald-700">
                <Sparkles className="h-3.5 w-3.5" />
                Sponsored
            </div>

            <h3 className="mt-4 text-lg font-semibold tracking-tight text-slate-900">
                Recommended for your team setup
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-600">
                Curated support for office selection, fit-out planning, and enterprise onboarding.
            </p>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-white p-4 shadow-sm">
                    <p className="text-sm font-semibold text-slate-900">Workspace tours</p>
                    <p className="mt-1 text-sm text-slate-500">
                        Explore layouts before finalizing the deal.
                    </p>
                </div>
                <div className="rounded-2xl bg-white p-4 shadow-sm">
                    <p className="text-sm font-semibold text-slate-900">Deal support</p>
                    <p className="mt-1 text-sm text-slate-500">
                        Assistance from enquiry to onboarding.
                    </p>
                </div>
            </div>
        </section>
    )
}

export default PrivateOfficeSponsoredCard;