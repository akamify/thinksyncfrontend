'use client';

import { useState, useEffect } from 'react';
import Icon from '@/components/ui/AppIcon';

interface CouponCardProps {
  code: string;
  title: string;
  description: string;
  discount: string;
  validUntil: string;
  terms: string[];
  applicableTo: string[];
}

export default function CouponCard({
  code,
  title,
  description,
  discount,
  validUntil,
  terms,
  applicableTo,
}: CouponCardProps) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [showTerms, setShowTerms] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  const handleCopy = () => {
    if (!isHydrated) return;
    
    navigator.clipboard.writeText(code);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  if (!isHydrated) {
    return (
      <div className="rounded-xl border-2 border-dashed border-primary/30 bg-card p-6 shadow-warm-md">
        <div className="space-y-4">
          <div className="flex items-start justify-between">
            <div className="flex-1 space-y-2">
              <div className="inline-flex items-center space-x-2 rounded-full bg-primary/10 px-3 py-1">
                <Icon name="TagIcon" size={16} className="text-primary" variant="solid" />
                <span className="font-caption text-xs font-medium text-primary">{discount}</span>
              </div>
              <h3 className="font-heading text-xl font-semibold text-foreground">{title}</h3>
              <p className="font-body text-sm text-muted-foreground">{description}</p>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg bg-muted p-4">
            <div className="flex items-center space-x-3">
              <Icon name="TicketIcon" size={24} className="text-primary" variant="solid" />
              <span className="font-data text-lg font-medium text-foreground">{code}</span>
            </div>
            <button
              className="flex items-center space-x-2 rounded-lg bg-primary px-4 py-2 font-caption text-sm font-medium text-primary-foreground transition-smooth hover:scale-[0.97]"
              aria-label="Copy coupon code"
            >
              <Icon name="ClipboardDocumentIcon" size={18} />
              <span>Copy</span>
            </button>
          </div>

          <div className="space-y-2 border-t border-border pt-4">
            <div className="flex items-center space-x-2 text-muted-foreground">
              <Icon name="ClockIcon" size={16} />
              <span className="font-caption text-xs">Valid until {validUntil}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {applicableTo.map((item, index) => (
                <span
                  key={index}
                  className="rounded-full bg-secondary/10 px-3 py-1 font-caption text-xs text-secondary"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border-2 border-dashed border-primary/30 bg-card p-6 shadow-warm-md transition-smooth hover:shadow-warm-lg">
      <div className="space-y-4">
        <div className="flex items-start justify-between">
          <div className="flex-1 space-y-2">
            <div className="inline-flex items-center space-x-2 rounded-full bg-primary/10 px-3 py-1">
              <Icon name="TagIcon" size={16} className="text-primary" variant="solid" />
              <span className="font-caption text-xs font-medium text-primary">{discount}</span>
            </div>
            <h3 className="font-heading text-xl font-semibold text-foreground">{title}</h3>
            <p className="font-body text-sm text-muted-foreground">{description}</p>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-lg bg-muted p-4">
          <div className="flex items-center space-x-3">
            <Icon name="TicketIcon" size={24} className="text-primary" variant="solid" />
            <span className="font-data text-lg font-medium text-foreground">{code}</span>
          </div>
          <button
            onClick={handleCopy}
            className={`flex items-center space-x-2 rounded-lg px-4 py-2 font-caption text-sm font-medium transition-smooth hover:scale-[0.97] ${
              isCopied
                ? 'bg-success text-success-foreground'
                : 'bg-primary text-primary-foreground'
            }`}
            aria-label={isCopied ? 'Code copied' : 'Copy coupon code'}
          >
            <Icon name={isCopied ? 'CheckIcon' : 'ClipboardDocumentIcon'} size={18} />
            <span>{isCopied ? 'Copied!' : 'Copy'}</span>
          </button>
        </div>

        <div className="space-y-2 border-t border-border pt-4">
          <div className="flex items-center space-x-2 text-muted-foreground">
            <Icon name="ClockIcon" size={16} />
            <span className="font-caption text-xs">Valid until {validUntil}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {applicableTo.map((item, index) => (
              <span
                key={index}
                className="rounded-full bg-secondary/10 px-3 py-1 font-caption text-xs text-secondary"
              >
                {item}
              </span>
            ))}
          </div>
          <button
            onClick={() => setShowTerms(!showTerms)}
            className="flex items-center space-x-2 pt-2 font-caption text-xs text-primary transition-smooth hover:text-primary/80"
          >
            <span>Terms & Conditions</span>
            <Icon
              name="ChevronDownIcon"
              size={16}
              className={`transition-smooth ${showTerms ? 'rotate-180' : ''}`}
            />
          </button>
          {showTerms && (
            <ul className="space-y-1 rounded-lg bg-muted p-3">
              {terms.map((term, index) => (
                <li key={index} className="flex items-start space-x-2">
                  <Icon name="CheckCircleIcon" size={14} className="mt-0.5 text-success" variant="solid" />
                  <span className="font-caption text-xs text-muted-foreground">{term}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}