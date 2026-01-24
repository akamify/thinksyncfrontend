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

interface ComparisonTableProps {
  data: ComparisonFeature[];
}

const ComparisonTable = ({ data }: ComparisonTableProps) => {
  const [isHydrated, setIsHydrated] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  if (!isHydrated) {
    return (
      <div className="w-full overflow-hidden rounded-xl bg-card p-6 shadow-warm-md">
        <div className="h-96 animate-pulse bg-muted/50" />
      </div>
    );
  }

  const plans = ['Hourly', 'Daily', 'Weekly', 'Monthly', 'Flex', 'Corporate'];

  const renderValue = (value: boolean | string) => {
    if (typeof value === 'boolean') {
      return value ? (
        <Icon name="CheckIcon" size={20} variant="solid" className="text-success" />
      ) : (
        <Icon name="XMarkIcon" size={20} className="text-muted-foreground/40" />
      );
    }
    return <span className="font-body text-sm text-foreground">{value}</span>;
  };

  if (isMobile) {
    return (
      <div className="w-full overflow-x-auto rounded-xl bg-card shadow-warm-md">
        <div className="min-w-[800px] p-4">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="sticky left-0 z-10 bg-card px-4 py-3 text-left">
                  <span className="font-caption text-xs font-medium text-muted-foreground">
                    Features
                  </span>
                </th>
                {plans.map((plan) => (
                  <th key={plan} className="px-4 py-3 text-center">
                    <span className="font-caption text-xs font-medium text-foreground">
                      {plan}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((category, catIndex) => (
                <>
                  <tr key={`cat-${catIndex}`} className="bg-muted/30">
                    <td
                      colSpan={7}
                      className="sticky left-0 z-10 bg-muted/30 px-4 py-3"
                    >
                      <span className="font-heading text-sm font-semibold text-foreground">
                        {category.category}
                      </span>
                    </td>
                  </tr>
                  {category.features.map((feature, featIndex) => (
                    <tr
                      key={`feat-${catIndex}-${featIndex}`}
                      className="border-b border-border last:border-0"
                    >
                      <td className="sticky left-0 z-10 bg-card px-4 py-3">
                        <span className="font-body text-sm text-foreground">
                          {feature.name}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        {renderValue(feature.hourly)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {renderValue(feature.daily)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {renderValue(feature.weekly)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {renderValue(feature.monthly)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {renderValue(feature.flex)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {renderValue(feature.corporate)}
                      </td>
                    </tr>
                  ))}
                </>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full overflow-hidden rounded-xl bg-card shadow-warm-md">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="px-6 py-4 text-left">
                <span className="font-caption text-sm font-medium text-muted-foreground">
                  Features
                </span>
              </th>
              {plans.map((plan) => (
                <th key={plan} className="px-6 py-4 text-center">
                  <span className="font-heading text-base font-semibold text-foreground">
                    {plan}
                  </span>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {data.map((category, catIndex) => (
              <Fragment key={`category-${catIndex}`}>
                <tr className="bg-muted/20">
                  <td colSpan={7} className="px-6 py-3">
                    <span className="font-heading text-sm font-semibold text-foreground">
                      {category.category}
                    </span>
                  </td>
                </tr>
                {category.features.map((feature, featIndex) => (
                  <tr
                    key={`feat-${catIndex}-${featIndex}`}
                    className="border-b border-border transition-smooth hover:bg-muted/10 last:border-0"
                  >
                    <td className="px-6 py-4">
                      <span className="font-body text-sm text-foreground">
                        {feature.name}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      {renderValue(feature.hourly)}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {renderValue(feature.daily)}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {renderValue(feature.weekly)}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {renderValue(feature.monthly)}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {renderValue(feature.flex)}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {renderValue(feature.corporate)}
                    </td>
                  </tr>
                ))}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ComparisonTable;