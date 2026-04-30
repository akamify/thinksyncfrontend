'use client';

import {
  Play,
  ArrowRight,
  Sparkles,
  Building2,
  MapPin,
  CalendarClock,
  ShieldCheck,
  Users,
} from 'lucide-react';

const highlights = [
  {
    icon: Building2,
    title: 'Premium workspaces',
    desc: 'Private offices, hot desks, and team cabins for every setup.',
  },
 
  {
    icon: CalendarClock,
    title: 'Flexible plans',
    desc: 'Daily, weekly, monthly, and custom booking options.',
  },
 
];

export default function PlatformSponsored({ onViewPlans, media }) {
  return (
    <section className="w-full space-y-4">
      {/* Media Card */}
      <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">
        <div className="relative w-full aspect-video bg-slate-100">
          {media?.type === 'video' ? (
            <iframe
              className="h-full w-full"
              src={media.src}
              title={media.title || 'Sponsored video'}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : media?.type === 'image' ? (
            <img
              src={media.src}
              alt={media.alt || 'Sponsored banner'}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-purple-100 via-white to-indigo-100">
              <div className="text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-lg">
                  <Play className="h-6 w-6 text-purple-600" />
                </div>
                <p className="mt-3 text-sm font-semibold text-slate-900">
                  Sponsored Spotlight
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Video or image can go here
                </p>
              </div>
            </div>
          )}

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-black/10 to-transparent" />
          <div className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-purple-700 backdrop-blur">
            Sponsored
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-600 text-white shadow-md">
            <Sparkles className="h-5 w-5" />
          </div>

          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-purple-600">
              Recommended for you
            </p>
            <h3 className="mt-1 text-lg font-semibold tracking-tight text-slate-900">
              Discover premium coworking spaces on ThinkSync
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Explore flexible workspaces, meeting rooms, private offices,
              and team-friendly setups built for modern work.
            </p>
          </div>
        </div>

        {/* Highlights */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-1">
          {highlights.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-4 transition hover:border-purple-200 hover:bg-purple-50/60"
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-purple-600 shadow-sm">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900">
                      {item.title}
                    </h4>
                    <p className="mt-1 text-xs leading-5 text-slate-600">
                      {item.desc}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Trust / Value Strip */}
        <div className="mt-5 rounded-2xl bg-gradient-to-r from-slate-50 to-purple-50/60 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Users className="h-4 w-4 text-purple-600" />
            Why businesses choose ThinkSync Space
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {['Verified spaces', 'Fast booking', 'Team ready', 'Best locations'].map(
              (tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-medium text-slate-700 shadow-sm"
                >
                  {tag}
                </span>
              ),
            )}
          </div>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Find flexible offices, compare options, and move faster with a
            platform built for coworking discovery and growth.
          </p>
        </div>
      </div>

      {/* CTA */}
      <button
        onClick={onViewPlans}
        className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-md transition hover:opacity-95 active:scale-[0.99]"
      >
        View Plans
        <ArrowRight className="h-4 w-4" />
      </button>
    </section>
  );
}