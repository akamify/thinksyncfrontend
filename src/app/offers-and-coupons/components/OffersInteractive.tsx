'use client';

import { useState, useEffect } from 'react';
import OfferBanner from './OfferBanner';
import CouponCard from './CouponCard';
import CategoryFilter from './CategoryFilter';
import CountdownTimer from './CountdownTimer';
import PartnerOffers from './PartnerOffers';
import ReferralProgram from './ReferralProgram';
import SocialShare from './SocialShare';
import SortFooter from '@/components/common/SortFooter';

interface Category {
  id: string;
  label: string;
  icon: string;
  count: number;
}

interface Coupon {
  id: string;
  code: string;
  title: string;
  description: string;
  discount: string;
  validUntil: string;
  terms: string[];
  applicableTo: string[];
  category: string;
}

interface PartnerOffer {
  id: string;
  partnerName: string;
  partnerLogo: string;
  partnerLogoAlt: string;
  offerTitle: string;
  description: string;
  discount: string;
  category: string;
}

interface OffersInteractiveProps {
  categories: Category[];
  coupons: Coupon[];
  partnerOffers: PartnerOffer[];
}

export default function OffersInteractive({
  categories,
  coupons,
  partnerOffers,
}: OffersInteractiveProps) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  const filteredCoupons = isHydrated
    ? activeCategory === 'all'
      ? coupons
      : coupons.filter((coupon) => coupon.category === activeCategory)
    : coupons;

  const handleCategoryChange = (categoryId: string) => {
    setActiveCategory(categoryId);
  };

  return (
    <>
      {/* Featured Banner */}
      <section className="mb-20 transform-gpu">
        <OfferBanner
          title="New Year Special - Limited Time Only!"
          description="Get up to 50% off on all monthly memberships. Book your perfect workspace today."
          discount="50% OFF"
          validUntil="31 Jan"
          image="https://images.pexels.com/photos/3184418/pexels-photo-3184418.jpeg"
          alt="Modern co-working space"
          ctaText="Claim Offer"
          ctaLink="/pricing-plans"
        />
      </section>

      {/* Countdown Timer */}
      <section className="mb-12">
        <CountdownTimer
          endDate="2026-01-31T23:59:59"
          title="Offer Ends In"
        />
      </section>

      {/* Coupons Section */}
      <section className="mb-12">
        <div className="mb-8">
          <h2 className="mb-2 font-heading text-2xl font-semibold text-foreground lg:text-3xl">
            Active Coupons & Deals
          </h2>
          <p className="font-body text-base text-muted-foreground">
            Browse and apply exclusive discount codes to save on your bookings
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[300px,1fr]">
          {/* Category Filter - Desktop */}
          <div className="hidden lg:block">
            <CategoryFilter
              categories={categories}
              activeCategory={activeCategory}
              onCategoryChange={handleCategoryChange}
            />
          </div>

          {/* Category Filter - Small: Dropdown (sm and down) */}
          <div className="md:hidden mb-4">
            <label htmlFor="category-select" className="sr-only">
              Filter by category
            </label>
            <div className="relative">
              <select
                id="category-select"
                value={activeCategory}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="block w-full rounded-lg border bg-background px-3 py-2 text-sm shadow-sm focus:border-primary focus:ring-primary"
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.label} {category.count ? `(${category.count})` : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          
          {/* Responsive Coupon Grid */}
          <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2">
            {filteredCoupons.map((coupon) => (
              <CouponCard key={coupon.id} {...coupon} />
            ))}
          </div>
        </div>

      </section>

      {/* Partner Offers */}
      <section className="mb-12">
        <PartnerOffers offers={partnerOffers} />
      </section>

      {/* Referral Program */}
      <section className="mb-12">
        <ReferralProgram
          referralCode="THINK2026"
          earnAmount="₹500"
          friendEarnAmount="₹300"
          steps={[
            'Share your unique referral code with friends and colleagues',
            'Your friend signs up using your code and makes their first booking',
            'You both receive credits in your ThinkSync wallet instantly',
            'Use credits for any future bookings or membership upgrades',
          ]}
        />
      </section>

      {/* Social Share */}
      <section className='mb-4'>
        <SocialShare
          title="Amazing Workspace Offers at ThinkSync"
          description="Discover exclusive deals and discounts on premium co-working spaces"
        />
      </section>
      <div className='bg-white'>
        <SortFooter />
      </div>
    </>
  );
}