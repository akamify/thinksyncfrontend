'use client';

import { useState, useEffect } from 'react';
import Icon from '@/components/ui/AppIcon';

interface ReferralProgramProps {
  referralCode: string;
  earnAmount: string;
  friendEarnAmount: string;
  steps: string[];
}

export default function ReferralProgram({
  referralCode,
  earnAmount,
  friendEarnAmount,
  steps,
}: ReferralProgramProps) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  const handleCopy = () => {
    if (!isHydrated) return;
    
    navigator.clipboard.writeText(referralCode);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  if (!isHydrated) {
    return (
      <div className="rounded-xl bg-gradient-to-br from-secondary to-secondary/80 p-8 shadow-warm-xl">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="space-y-6">
            <div className="flex items-center space-x-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary-foreground/10">
                <Icon name="UserGroupIcon" size={24} className="text-secondary-foreground" variant="solid" />
              </div>
              <h2 className="font-heading text-2xl font-semibold text-secondary-foreground lg:text-3xl">
                Refer & Earn
              </h2>
            </div>
            <p className="font-body text-base text-secondary-foreground/90">
              Share ThinkSync with your friends and earn rewards when they join!
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-lg bg-secondary-foreground/10 p-4">
                <div className="font-data text-3xl font-bold text-secondary-foreground">
                  {earnAmount}
                </div>
                <div className="font-caption text-sm text-secondary-foreground/80">You Earn</div>
              </div>
              <div className="rounded-lg bg-secondary-foreground/10 p-4">
                <div className="font-data text-3xl font-bold text-secondary-foreground">
                  {friendEarnAmount}
                </div>
                <div className="font-caption text-sm text-secondary-foreground/80">Friend Earns</div>
              </div>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-secondary-foreground/10 p-4">
              <div className="flex items-center space-x-3">
                <Icon name="LinkIcon" size={20} className="text-secondary-foreground" />
                <span className="font-data text-lg font-medium text-secondary-foreground">
                  {referralCode}
                </span>
              </div>
              <button
                className="flex items-center space-x-2 rounded-lg bg-accent px-4 py-2 font-caption text-sm font-medium text-accent-foreground transition-smooth hover:scale-[0.97]"
                aria-label="Copy referral code"
              >
                <Icon name="ClipboardDocumentIcon" size={18} />
                <span>Copy</span>
              </button>
            </div>
          </div>
          <div className="space-y-4">
            <h3 className="font-heading text-xl font-semibold text-secondary-foreground">
              How It Works
            </h3>
            {steps.map((step, index) => (
              <div key={index} className="flex items-start space-x-4">
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-accent">
                  <span className="font-data text-sm font-bold text-accent-foreground">
                    {index + 1}
                  </span>
                </div>
                <p className="pt-1 font-body text-sm text-secondary-foreground/90">{step}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-gradient-to-br from-secondary to-secondary/80 p-8 shadow-warm-xl">
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-6">
          <div className="flex items-center space-x-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary-foreground/10">
              <Icon name="UserGroupIcon" size={24} className="text-secondary-foreground" variant="solid" />
            </div>
            <h2 className="font-heading text-2xl font-semibold text-secondary-foreground lg:text-3xl">
              Refer & Earn
            </h2>
          </div>
          <p className="font-body text-base text-secondary-foreground/90">
            Share ThinkSync with your friends and earn rewards when they join!
          </p>
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-lg bg-secondary-foreground/10 p-4">
              <div className="font-data text-3xl font-bold text-secondary-foreground">
                {earnAmount}
              </div>
              <div className="font-caption text-sm text-secondary-foreground/80">You Earn</div>
            </div>
            <div className="rounded-lg bg-secondary-foreground/10 p-4">
              <div className="font-data text-3xl font-bold text-secondary-foreground">
                {friendEarnAmount}
              </div>
              <div className="font-caption text-sm text-secondary-foreground/80">Friend Earns</div>
            </div>
          </div>
          <div className="flex items-center justify-between rounded-lg bg-secondary-foreground/10 p-4">
            <div className="flex items-center space-x-3">
              <Icon name="LinkIcon" size={20} className="text-secondary-foreground" />
              <span className="font-data text-lg font-medium text-secondary-foreground">
                {referralCode}
              </span>
            </div>
            <button
              onClick={handleCopy}
              className={`flex items-center space-x-2 rounded-lg px-4 py-2 font-caption text-sm font-medium transition-smooth hover:scale-[0.97] ${
                isCopied
                  ? 'bg-success text-success-foreground'
                  : 'bg-accent text-accent-foreground'
              }`}
              aria-label={isCopied ? 'Code copied' : 'Copy referral code'}
            >
              <Icon name={isCopied ? 'CheckIcon' : 'ClipboardDocumentIcon'} size={18} />
              <span>{isCopied ? 'Copied!' : 'Copy'}</span>
            </button>
          </div>
        </div>
        <div className="space-y-4">
          <h3 className="font-heading text-xl font-semibold text-secondary-foreground">
            How It Works
          </h3>
          {steps.map((step, index) => (
            <div key={index} className="flex items-start space-x-4">
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-accent">
                <span className="font-data text-sm font-bold text-accent-foreground">
                  {index + 1}
                </span>
              </div>
              <p className="pt-1 font-body text-sm text-secondary-foreground/90">{step}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}