'use client';

import Link from 'next/link';
import Icon from '@/components/ui/AppIcon';
import Image from 'next/image';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const shareText = "Check out these amazing workspace plans at ThinkSync!";

  const socialLinks = [
    { name: 'Instagram', icon: 'InstagramIcon', href: '#', color: 'hover:bg-pink-500' },
    { name: 'Facebook', icon: 'FacebookIcon', href: '#', color: 'hover:bg-blue-600' },
    { name: 'Twitter', icon: 'TwitterIcon', href: '#', color: 'hover:bg-black' },
    { name: 'LinkedIn', icon: 'LinkedInIcon', href: '#', color: 'hover:bg-blue-700' },
  ];

  const shareActions = [
    { 
      name: 'WhatsApp', 
      icon: 'ChatBubbleLeftIcon', 
      color: 'bg-[#25D366]', 
      action: () => window.open(`https://wa.me/?text=${encodeURIComponent(shareText + ' ' + shareUrl)}`) 
    },
    { 
      name: 'Copy Link', 
      icon: 'LinkIcon', 
      color: 'bg-slate-900', 
      action: () => {
        navigator.clipboard.writeText(shareUrl);
        alert('Link copied to clipboard!');
      }
    },
  ];

  const legalLinks = [
    { label: 'Privacy Policy', href: '/privacy' },
    { label: 'Terms of Service', href: '/terms' },
    { label: 'Cookie Policy', href: '/cookies' },
    { label: 'Refund Policy', href: '/refunds' },
  ];

  return (
    <footer className="relative border-t border-slate-100 bg-white pt-6 pb-4">
      {/* Soft Top Glow */}
      <div className="absolute top-0 left-1/2 -z-10 h-px w-1/2 -translate-x-1/2 bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent" />

      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-12 lg:flex-row lg:items-start">
          
          {/* Brand & Social Column */}
          <div className="flex flex-col items-center lg:items-start">
            <div className="relative mb-6">
              <Image 
                src="/thinkSyncLogo.png"
                alt="Think Sync Logo"
                width={120}
                height={40}
                className="h-auto w-auto object-contain"
                priority
              />
            </div>
            <p className="max-w-[280px] text-center text-sm leading-relaxed text-slate-500 lg:text-left">
              Redefining productivity with synchronized workspace solutions.
            </p>
            
            {/* Social Icons with Hover Rings */}
            <div className="mt-8 flex gap-3">
              {socialLinks.map((social) => (
                <Link 
                  key={social.name} 
                  href={social.href} 
                  className={`group flex h-10 w-10 items-center justify-center rounded-full border border-slate-100 bg-white text-slate-400 transition-all duration-300 hover:text-white ${social.color} hover:border-transparent hover:shadow-lg hover:-translate-y-1`}
                  aria-label={social.name}
                >
                  <Icon name={social.icon as any} size={18} variant="solid" />
                </Link>
              ))}
            </div>
          </div>

          {/* Pricing Share Hub - Modernized */}
          <div className="w-full max-w-sm rounded-[2rem] bg-slate-50 p-8 ring-1 ring-inset ring-slate-200/60 lg:max-w-md">
            <div className="flex items-center gap-3 mb-6">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-indigo-200 shadow-lg">
                <Icon name="ShareIcon" size={16} variant="solid" />
              </div>
              <div>
                <h3 className="text-xs font-black uppercase tracking-widest text-slate-900">Share Pricing</h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Collaborate with your team</p>
              </div>
            </div>
            
            <div className="flex flex-wrap gap-3 mb-6">
              {shareActions.map((share) => (
                <button
                  key={share.name}
                  onClick={share.action}
                  className={`flex flex-1 items-center justify-center gap-2 rounded-xl ${share.color} py-3 text-xs font-bold text-white shadow-md transition-all hover:brightness-110 active:scale-95`}
                >
                  <Icon name={share.icon as any} size={14} />
                  {share.name}
                </button>
              ))}
            </div>
            
            {/* URL Display with Glass Look */}
            <div className="group relative flex items-center gap-2 rounded-xl bg-white p-3 ring-1 ring-slate-200 transition-focus-within:ring-indigo-500">
              <div className="flex-1 overflow-hidden">
                <p className="truncate text-[10px] font-medium text-slate-400">
                  {shareUrl || 'thinksync.work/pricing'}
                </p>
              </div>
              <Icon name="LinkIcon" size={12} className="text-slate-300 group-hover:text-indigo-500 transition-colors" />
            </div>
          </div>
        </div>

        {/* Bottom Legal Section */}
        <div className="mt-4 flex flex-col items-center justify-between border-t border-slate-100 pt-8 gap-6 md:flex-row">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
            &copy; {currentYear} PARTNERSPLACE VENTURES PRIVATE LIMITED
          </p>   
          
          <nav className="flex flex-wrap justify-center gap-x-8 gap-y-4">
            {legalLinks.map((link) => (
              <Link 
                key={link.label} 
                href={link.href} 
                className="text-[10px] font-bold uppercase tracking-widest text-slate-400 transition-colors hover:text-indigo-600"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
};

export default Footer;