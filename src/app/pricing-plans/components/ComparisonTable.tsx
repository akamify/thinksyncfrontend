'use client';

import { useState, useEffect, Fragment } from 'react';
import Icon from '@/components/ui/AppIcon';

interface ComparisonFeature {
  category: string;
  features: {
    name: string;
    hourly: boolean | string;
    daily: boolean | string;
    weekly: boolean | string;
    monthly: boolean | string;
    flex: boolean | string;
    corporate: boolean | string;
  }[];
}

const ComparisonTable = ({ data }: { data: ComparisonFeature[] }) => {
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  const plans = [
    { id: 'hourly', name: 'Hourly' },
    { id: 'daily', name: 'Daily' },
    { id: 'weekly', name: 'Weekly' },
    { id: 'monthly', name: 'Monthly', highlight: true },
    { id: 'flex', name: 'Flex' },
    { id: 'corporate', name: 'Corporate', highlight: true },
  ];

  const renderValue = (value: boolean | string, isHigh: boolean) => {
    if (typeof value === 'boolean') {
      return value ? (
        <div className="flex justify-center">
          <div className={`flex h-7 w-7 md:h-9 md:w-9 items-center justify-center rounded-full shrink-0 ${
            isHigh ? 'bg-indigo-600 text-white shadow-md' : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
          }`}>
            <Icon name="CheckIcon" size={16} variant="solid" />
          </div>
        </div>
      ) : (
        <div className="flex justify-center">
          <div className="flex h-7 w-7 md:h-9 md:w-9 items-center justify-center rounded-full bg-slate-50 text-slate-300 border border-slate-100 shrink-0">
            <Icon name="XMarkIcon" size={16} strokeWidth={2.5} />
          </div>
        </div>
      );
    }
    return (
      <div className="flex justify-center text-center">
        <span className={`inline-flex items-center rounded-full px-2 md:px-3 py-1 text-[10px] md:text-[11px] font-black leading-none border ${
          isHigh ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-slate-100 text-slate-700 border-slate-200'
        }`}>
          {value}
        </span>
      </div>
    );
  };

  if (!isHydrated) return <div className="h-96 w-full animate-pulse rounded-3xl bg-slate-100" />;

  return (
    <div className="group relative w-full rounded-[2rem] border border-slate-200 bg-white shadow-xl lg:rounded-[3rem]">
      {/* Mobile Swipe Hint */}
      <div className="flex items-center justify-center gap-2 py-3 lg:hidden border-b border-slate-50 bg-indigo-50/50 rounded-t-[2rem]">
        <Icon name="ArrowsRightLeftIcon" size={14} className="text-indigo-600 animate-pulse" />
        <span className="text-[10px] font-black uppercase tracking-widest text-indigo-600">Swipe to compare plans</span>
      </div>

      <div className="overflow-x-auto overflow-y-hidden">
        {/* border-separate is key to making sticky work with borders */}
        <table className="w-full border-separate border-spacing-0">
          <thead>
            <tr>
              {/* Corner Cell - Sticky both ways */}
              <th className="sticky left-0 top-0 z-40 min-w-[160px] md:min-w-[280px] bg-slate-50 px-5 md:px-10 py-6 md:py-10 text-left border-b border-r border-slate-200">
                <span className="text-[10px] md:text-[12px] font-black uppercase tracking-[0.2em] text-slate-400">
                  Plans & Features
                </span>
              </th>
              {plans.map((plan) => (
                <th 
                  key={plan.id} 
                  className={`sticky top-0 z-30 px-4 md:px-6 py-6 md:py-10 text-center min-w-[120px] md:min-w-[160px] border-b border-slate-200 transition-colors ${
                    plan.highlight ? 'bg-indigo-50/50' : 'bg-slate-50'
                  }`}
                >
                  <span className={`text-xs md:text-base font-black tracking-tight uppercase ${
                    plan.highlight ? 'text-indigo-600' : 'text-slate-900'
                  }`}>
                    {plan.name}
                  </span>
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {data.map((category, catIndex) => (
              <Fragment key={`category-${catIndex}`}>
                {/* Section Header */}
                <tr>
                  <td className="sticky left-0 z-20 bg-slate-50/90 backdrop-blur-sm px-5 md:px-10 py-4 border-r border-slate-200">
                    <span className="text-[9px] md:text-xs font-black uppercase tracking-[0.2em] text-indigo-600">
                      {category.category}
                    </span>
                  </td>
                  {plans.map((p) => (
                    <td key={p.id} className={`bg-slate-50/30 ${p.highlight ? 'bg-indigo-50/20' : ''}`} />
                  ))}
                </tr>

                {/* Feature Rows */}
                {category.features.map((feature, featIndex) => (
                  <tr key={`feat-${catIndex}-${featIndex}`} className="group hover:bg-slate-50/50 transition-colors">
                    <td className="sticky left-0 z-20 bg-white px-5 md:px-10 py-4 md:py-6 border-r border-slate-100 group-hover:bg-slate-50 transition-colors">
                      <span className="text-[11px] md:text-[14px] font-bold text-slate-600 group-hover:text-slate-900 transition-colors block">
                        {feature.name}
                      </span>
                    </td>
                    <td className="px-4 py-4 md:px-6 md:py-6">{renderValue(feature.hourly, false)}</td>
                    <td className="px-4 py-4 md:px-6 md:py-6">{renderValue(feature.daily, false)}</td>
                    <td className="px-4 py-4 md:px-6 md:py-6">{renderValue(feature.weekly, false)}</td>
                    <td className="px-4 py-4 md:px-6 md:py-6 bg-indigo-50/10">{renderValue(feature.monthly, true)}</td>
                    <td className="px-4 py-4 md:px-6 md:py-6">{renderValue(feature.flex, false)}</td>
                    <td className="px-4 py-4 md:px-6 md:py-6 bg-indigo-50/10">{renderValue(feature.corporate, true)}</td>
                  </tr>
                ))}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>

      {/* Subtle Right Shadow Overlay to indicate more content on mobile */}
      <div className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-white/80 to-transparent lg:hidden" />
    </div>
  );
};

export default ComparisonTable;