'use client';

import { useState, useEffect } from 'react';
import Icon from '@/components/ui/AppIcon';

interface SocialShareProps {
  title: string;
  description: string;
}

export default function SocialShare({ title, description }: SocialShareProps) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [shareSuccess, setShareSuccess] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  const handleShare = (platform: string) => {
    if (!isHydrated) return;

    const url = window.location.href;
    const text = `${title} - ${description}`;

    let shareUrl = '';
    switch (platform) {
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
        break;
      case 'twitter':
        shareUrl = `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
        break;
      case 'linkedin':
        shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
        break;
      case 'whatsapp':
        shareUrl = `https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`;
        break;
    }

    if (shareUrl) {
      window.open(shareUrl, '_blank', 'width=600,height=400');
      setShareSuccess(true);
      setTimeout(() => setShareSuccess(false), 2000);
    }
  };

  const socialPlatforms = [
    { id: 'facebook', name: 'Facebook', icon: 'ShareIcon', color: 'bg-[#1877F2]' },
    { id: 'twitter', name: 'Twitter', icon: 'ShareIcon', color: 'bg-[#1DA1F2]' },
    { id: 'linkedin', name: 'LinkedIn', icon: 'ShareIcon', color: 'bg-[#0A66C2]' },
    { id: 'whatsapp', name: 'WhatsApp', icon: 'ShareIcon', color: 'bg-[#25D366]' },
  ];

  if (!isHydrated) {
    return (
      <div className="rounded-xl border border-border bg-card p-6 shadow-warm-md">
        <h3 className="mb-4 font-heading text-lg font-semibold text-foreground">
          Share These Offers
        </h3>
        <p className="mb-4 font-body text-sm text-muted-foreground">
          Help your friends discover amazing workspace deals!
        </p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {socialPlatforms.map((platform) => (
            <button
              key={platform.id}
              className={`flex items-center justify-center space-x-2 rounded-lg ${platform.color} px-4 py-3 font-caption text-sm font-medium text-white transition-smooth hover:scale-[0.97]`}
              aria-label={`Share on ${platform.name}`}
            >
              <Icon name={platform.icon as any} size={18} />
              <span className="hidden sm:inline">{platform.name}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card p-6 shadow-warm-md">
      <h3 className="mb-4 font-heading text-lg font-semibold text-foreground">
        Share These Offers
      </h3>
      <p className="mb-4 font-body text-sm text-muted-foreground">
        Help your friends discover amazing workspace deals!
      </p>
      {shareSuccess && (
        <div className="mb-4 flex items-center space-x-2 rounded-lg bg-success/10 px-4 py-2 text-success">
          <Icon name="CheckCircleIcon" size={18} variant="solid" />
          <span className="font-caption text-sm">Shared successfully!</span>
        </div>
      )}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {socialPlatforms.map((platform) => (
          <button
            key={platform.id}
            onClick={() => handleShare(platform.id)}
            className={`flex items-center justify-center space-x-2 rounded-lg ${platform.color} px-4 py-3 font-caption text-sm font-medium text-white transition-smooth hover:scale-[0.97]`}
            aria-label={`Share on ${platform.name}`}
          >
            <Icon name={platform.icon as any} size={18} />
            <span className="hidden sm:inline">{platform.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}