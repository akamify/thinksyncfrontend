'use client';

import { useState, useEffect } from 'react';
import Icon from '@/components/ui/AppIcon';

const LiveChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(false);

  useEffect(() => {
    // Check if current time is within business hours (9 AM - 7 PM IST)
    const checkBusinessHours = () => {
      const now = new Date();
      const hours = now.getHours();
      const day = now.getDay();
      
      // Monday to Friday, 9 AM to 7 PM
      const isBusinessDay = day >= 1 && day <= 5;
      const isBusinessHours = hours >= 9 && hours < 19;
      
      setIsOnline(isBusinessDay && isBusinessHours);
    };

    checkBusinessHours();
    const interval = setInterval(checkBusinessHours, 60000); // Check every minute

    return () => clearInterval(interval);
  }, []);

  return (
    <>
      {/* Chat Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-4 right-4 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-primary shadow-warm-xl transition-smooth hover:scale-110 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 sm:bottom-6 sm:right-6 sm:h-14 sm:w-14 lg:h-16 lg:w-16"
        aria-label="Open live chat"
      >
        {isOpen ? (
          <Icon name="XMarkIcon" size={20} className="text-primary-foreground sm:h-6 sm:w-6" />
        ) : (
          <Icon name="ChatBubbleLeftRightIcon" size={20} className="text-primary-foreground sm:h-6 sm:w-6" />
        )}
        {isOnline && !isOpen && (
          <span className="absolute right-0 top-0 flex h-3 w-3 sm:h-4 sm:w-4">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-75" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-success sm:h-4 sm:w-4" />
          </span>
        )}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-16 right-4 z-50 w-[calc(100vw-2rem)] max-w-sm animate-scale-in overflow-hidden rounded-xl bg-card shadow-warm-2xl sm:bottom-24 sm:right-6 sm:w-80 lg:w-96">
          {/* Header */}
          <div className="bg-primary p-4">
            <div className="flex items-center space-x-3">
              <div className="relative">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-foreground/20">
                  <Icon name="UserIcon" size={20} className="text-primary-foreground" />
                </div>
                {isOnline && (
                  <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-primary bg-success" />
                )}
              </div>
              <div>
                <p className="font-body text-sm font-medium text-primary-foreground">
                  ThinkSync Support
                </p>
                <p className="font-caption text-xs text-primary-foreground/80">
                  {isOnline ? 'Online - Typically replies in minutes' : 'Offline - We\'ll respond via email'}
                </p>
              </div>
            </div>
          </div>

          {/* Chat Content */}
          <div className="h-80 overflow-y-auto bg-muted/30 p-4">
            <div className="space-y-4">
              {/* Welcome Message */}
              <div className="flex items-start space-x-2">
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary/10">
                  <Icon name="UserIcon" size={16} className="text-primary" />
                </div>
                <div className="flex-1 rounded-lg bg-card p-3 shadow-warm-sm">
                  <p className="font-body text-sm text-foreground">
                    Hi! 👋 Welcome to ThinkSync. How can we help you today?
                  </p>
                  <p className="mt-2 font-caption text-xs text-muted-foreground">
                    {new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="space-y-2">
                <p className="font-caption text-xs font-medium text-muted-foreground">
                  Quick Actions:
                </p>
                {[
                  { icon: 'BuildingOfficeIcon', label: 'Browse Spaces', href: '/listings-grid' },
                  { icon: 'CurrencyRupeeIcon', label: 'View Pricing', href: '/pricing-plans' },
                  { icon: 'TagIcon', label: 'Current Offers', href: '/offers-and-coupons' }
                ].map((action, index) => (
                  <a
                    key={index}
                    href={action.href}
                    className="flex items-center space-x-2 rounded-lg border border-border bg-card p-3 transition-smooth hover:bg-muted"
                  >
                    <Icon name={action.icon as any} size={18} className="text-primary" />
                    <span className="font-body text-sm text-foreground">{action.label}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Input Area */}
          <div className="border-t border-border bg-card p-4">
            {isOnline ? (
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  placeholder="Type your message..."
                  className="flex-1 rounded-lg border border-border bg-input px-4 py-2 font-body text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  disabled
                />
                <button
                  className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-smooth hover:scale-95"
                  disabled
                >
                  <Icon name="PaperAirplaneIcon" size={18} />
                </button>
              </div>
            ) : (
              <div className="text-center">
                <p className="mb-2 font-body text-sm text-muted-foreground">
                  We're currently offline
                </p>
                <a
                  href="mailto:support@thinksync.in"
                  className="inline-flex items-center space-x-2 rounded-lg bg-primary px-4 py-2 font-caption text-sm font-medium text-primary-foreground transition-smooth hover:scale-95"
                >
                  <Icon name="EnvelopeIcon" size={16} />
                  <span>Email Us Instead</span>
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default LiveChatWidget;