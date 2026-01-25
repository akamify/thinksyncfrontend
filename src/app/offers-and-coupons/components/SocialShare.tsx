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
  const [copyLinkSuccess, setCopyLinkSuccess] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  const handleShare = (platform: string) => {
    if (!isHydrated) return;

    const url = window.location.href;
    const text = `${title} - ${description}`;

    const platforms: Record<string, string> = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
      whatsapp: `https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`,
    };

    if (platforms[platform]) {
      window.open(platforms[platform], '_blank', 'width=600,height=400');
      setShareSuccess(true);
      setTimeout(() => setShareSuccess(false), 3000);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopyLinkSuccess(true);
    setTimeout(() => setCopyLinkSuccess(false), 2000);
  };

  const socialPlatforms = [
    { id: 'facebook', name: 'Facebook', color: 'hover:bg-[#1877F2]', glow: 'group-hover:shadow-[#1877F2]/20' },
    { id: 'twitter', name: 'Twitter', color: 'hover:bg-[#000000]', glow: 'group-hover:shadow-white/10' },
    { id: 'linkedin', name: 'LinkedIn', color: 'hover:bg-[#0A66C2]', glow: 'group-hover:shadow-[#0A66C2]/20' },
    { id: 'whatsapp', name: 'WhatsApp', color: 'hover:bg-[#25D366]', glow: 'group-hover:shadow-[#25D366]/20' },
  ];

  if (!isHydrated) return null;

  return (
    <div className="relative overflow-hidden rounded-[2.5rem] border border-slate-200 bg-white p-8 dark:border-white/5 dark:bg-slate-900 shadow-sm transition-all duration-500">
      
      {/* Decorative Glow Background */}
      <div className="absolute -bottom-24 -right-24 h-64 w-64 rounded-full bg-primary/5 blur-[80px]" />

      <div className="relative z-10 grid gap-10 lg:grid-cols-2 lg:items-center">
        
        {/* Text Section */}
        <div>
          <div className="mb-3 flex items-center gap-2 text-primary">
            <Icon name="RocketLaunchIcon" size={20} variant="solid" />
            <span className="text-[10px] font-black uppercase tracking-[0.3em]">Viral Reach</span>
          </div>
          <h2 className="font-heading text-2xl font-black tracking-tight text-slate-900 dark:text-white lg:text-3xl">
            Spread the <span className="text-primary">Value</span>
          </h2>
          <p className="mt-3 font-body text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            Found a deal that can help a colleague? Sharing is the fastest way to grow the ThinkSync community.
          </p>
        </div>

        {/* Action Section */}
        <div className="space-y-6">
          {/* Social Buttons Grid */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:gap-4">
            {socialPlatforms.map((platform) => (
              <button
                key={platform.id}
                onClick={() => handleShare(platform.id)}
                className={`group flex aspect-square flex-col items-center justify-center gap-2 rounded-2xl border border-slate-100 bg-slate-50 transition-all duration-300 dark:border-white/5 dark:bg-white/5 ${platform.color} ${platform.glow} hover:-translate-y-1`}
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm transition-transform group-hover:scale-110 dark:bg-slate-800">
                  <Icon 
                    name="ShareIcon" 
                    size={20} 
                    className="text-slate-600 transition-colors group-hover:text-primary dark:text-slate-300" 
                  />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 transition-colors group-hover:text-white dark:text-slate-400">
                  {platform.name}
                </span>
              </button>
            ))}
          </div>

          {/* Quick Copy URL Bar */}
          <div className="relative mt-4">
            <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white p-1.5 dark:border-white/10 dark:bg-slate-950/50">
              <div className="flex flex-1 items-center px-3 overflow-hidden">
                <Icon name="LinkIcon" size={16} className="text-slate-400 shrink-0" />
                <span className="ml-2 truncate text-xs font-medium text-slate-400">
                  {typeof window !== 'undefined' ? window.location.host + '/exclusive-offers' : ''}
                </span>
              </div>
              <button
                onClick={copyToClipboard}
                className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all active:scale-95 ${
                  copyLinkSuccess 
                  ? 'bg-emerald-500 text-white' 
                  : 'bg-slate-900 text-white dark:bg-primary'
                }`}
              >
                <Icon name={copyLinkSuccess ? 'CheckIcon' : 'DocumentDuplicateIcon'} size={14} />
                <span>{copyLinkSuccess ? 'Copied' : 'Copy Link'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Share Success Notification (Toast Style) */}
      {shareSuccess && (
        <div className="absolute inset-x-0 bottom-4 mx-auto flex w-fit animate-in fade-in slide-in-from-bottom-4 items-center gap-3 rounded-full bg-slate-900 px-6 py-3 shadow-2xl dark:bg-white">
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500">
            <Icon name="CheckIcon" size={14} className="text-white" />
          </div>
          <span className="text-xs font-black uppercase tracking-widest text-white dark:text-slate-900">
            Sharing Window Opened
          </span>
        </div>
      )}
    </div>
  );
}