import type { Metadata } from 'next';
import Header from '@/components/common/Header';
import Breadcrumb from '@/components/common/Breadcrumb';
import OffersInteractive from './components/OffersInteractive';

export const metadata: Metadata = {
  title: 'Offers and Coupons - ThinkSync',
  description: 'Discover exclusive offers, discount coupons, and promotional deals on premium co-working spaces. Save on memberships, day passes, and workspace bookings with ThinkSync.'
};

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

export default function OffersAndCouponsPage() {
  const categories: Category[] = [
  { id: 'all', label: 'All Offers', icon: 'SparklesIcon', count: 12 },
  { id: 'first-time', label: 'First Time Users', icon: 'UserPlusIcon', count: 3 },
  { id: 'seasonal', label: 'Seasonal Deals', icon: 'GiftIcon', count: 4 },
  { id: 'corporate', label: 'Corporate Plans', icon: 'BuildingOfficeIcon', count: 2 },
  { id: 'loyalty', label: 'Loyalty Rewards', icon: 'StarIcon', count: 3 }];


  const coupons: Coupon[] = [
  {
    id: '1',
    code: 'WELCOME50',
    title: 'First Booking Special',
    description: 'Get 50% off on your first workspace booking. Valid for all space types.',
    discount: '50% OFF',
    validUntil: '31/03/2026',
    terms: [
    'Valid only for first-time users',
    'Minimum booking of 4 hours required',
    'Cannot be combined with other offers',
    'Valid across all ThinkSync locations'],

    applicableTo: ['Private Office', 'Hot Desk', 'Meeting Room'],
    category: 'first-time'
  },
  {
    id: '2',
    code: 'NEWYEAR2026',
    title: 'New Year Mega Sale',
    description: 'Celebrate 2026 with exclusive discounts on monthly memberships.',
    discount: '40% OFF',
    validUntil: '31/01/2026',
    terms: [
    'Valid for monthly membership plans only',
    'Discount applies to first 3 months',
    'Auto-renewal at standard rates after offer period',
    'Limited to 100 redemptions'],

    applicableTo: ['Monthly Pass', 'Flex Pass'],
    category: 'seasonal'
  },
  {
    id: '3',
    code: 'CORP500',
    title: 'Corporate Team Discount',
    description: 'Special rates for teams of 5 or more members. Boost productivity together!',
    discount: '₹500 OFF',
    validUntil: '30/06/2026',
    terms: [
    'Minimum 5 team members required',
    'Valid for corporate plans only',
    'Annual commitment required',
    'Dedicated account manager included'],

    applicableTo: ['Corporate Plan'],
    category: 'corporate'
  },
  {
    id: '4',
    code: 'WEEKEND25',
    title: 'Weekend Warrior Deal',
    description: 'Work on weekends? Get 25% off on Saturday and Sunday bookings.',
    discount: '25% OFF',
    validUntil: '31/12/2026',
    terms: [
    'Valid only on Saturdays and Sundays',
    'Minimum 4-hour booking required',
    'Subject to availability',
    'Cannot be used with other weekend offers'],

    applicableTo: ['Hot Desk', 'Private Office'],
    category: 'seasonal'
  },
  {
    id: '5',
    code: 'LOYAL100',
    title: 'Loyalty Bonus',
    description: 'Thank you for being with us! Enjoy ₹100 off on your next booking.',
    discount: '₹100 OFF',
    validUntil: '31/03/2026',
    terms: [
    'Valid for members with 5+ bookings',
    'Automatically applied at checkout',
    'One-time use per member',
    'Valid across all locations'],

    applicableTo: ['All Spaces'],
    category: 'loyalty'
  },
  {
    id: '6',
    code: 'EARLYBIRD',
    title: 'Early Bird Special',
    description: 'Book before 9 AM and save 30% on day passes.',
    discount: '30% OFF',
    validUntil: '31/12/2026',
    terms: [
    'Booking must be made before 9:00 AM',
    'Valid for same-day bookings only',
    'Limited slots available',
    'Excludes public holidays'],

    applicableTo: ['Day Pass'],
    category: 'seasonal'
  },
  {
    id: '7',
    code: 'REFER300',
    title: 'Referral Reward',
    description: 'Refer a friend and both get ₹300 credits in your wallet.',
    discount: '₹300 CREDIT',
    validUntil: '31/12/2026',
    terms: [
    'Friend must complete first booking',
    'Credits valid for 6 months',
    'No limit on referrals',
    'Credits cannot be withdrawn'],

    applicableTo: ['All Spaces'],
    category: 'loyalty'
  },
  {
    id: '8',
    code: 'STUDENT20',
    title: 'Student Discount',
    description: 'Valid student ID holders get 20% off on all bookings.',
    discount: '20% OFF',
    validUntil: '31/12/2026',
    terms: [
    'Valid student ID required',
    'Verification needed at check-in',
    'Cannot be combined with other offers',
    'Valid for individual bookings only'],

    applicableTo: ['Hot Desk', 'Day Pass'],
    category: 'first-time'
  },
  {
    id: '9',
    code: 'BULK15',
    title: 'Bulk Booking Discount',
    description: 'Book 10+ hours in advance and save 15% on total cost.',
    discount: '15% OFF',
    validUntil: '31/12/2026',
    terms: [
    'Minimum 10 hours booking required',
    'Must be booked in single transaction',
    'Valid for 30 days from booking date',
    'Non-refundable after confirmation'],

    applicableTo: ['Private Office', 'Meeting Room'],
    category: 'corporate'
  },
  {
    id: '10',
    code: 'FLASH200',
    title: 'Flash Sale',
    description: 'Limited time offer! Get ₹200 off on bookings above ₹1000.',
    discount: '₹200 OFF',
    validUntil: '15/02/2026',
    terms: [
    'Minimum booking value ₹1000',
    'Valid for 48 hours only',
    'First 50 users only',
    'One-time use per user'],

    applicableTo: ['All Spaces'],
    category: 'seasonal'
  },
  {
    id: '11',
    code: 'MONTHLY10',
    title: 'Monthly Saver',
    description: 'Subscribe to monthly plan and get 10% off for first 6 months.',
    discount: '10% OFF',
    validUntil: '30/04/2026',
    terms: [
    'Valid for new monthly subscriptions',
    'Discount applies to first 6 months',
    'Auto-renewal at standard rates',
    'Cancellation allowed with 30 days notice'],

    applicableTo: ['Monthly Pass'],
    category: 'loyalty'
  },
  {
    id: '12',
    code: 'STARTUP35',
    title: 'Startup Booster',
    description: 'Registered startups get 35% off on annual corporate plans.',
    discount: '35% OFF',
    validUntil: '31/12/2026',
    terms: [
    'Valid startup registration required',
    'Annual commitment mandatory',
    'Minimum 3 team members',
    'Includes business address service'],

    applicableTo: ['Corporate Plan'],
    category: 'first-time'
  }];


  const partnerOffers: PartnerOffer[] = [
  {
    id: '1',
    partnerName: 'Cafe Coffee Day',
    partnerLogo: "https://images.unsplash.com/photo-1525630012010-f15cdfb960b0",
    partnerLogoAlt: 'Cafe Coffee Day logo with brown coffee cup icon on white background',
    offerTitle: 'Free Coffee with Day Pass',
    description: 'Get a complimentary coffee voucher with every day pass booking',
    discount: 'Free Coffee',
    category: 'Food & Beverage'
  },
  {
    id: '2',
    partnerName: 'Uber',
    partnerLogo: "https://img.rocket.new/generatedImages/rocket_gen_img_1ff44f416-1764728583547.png",
    partnerLogoAlt: 'Uber logo with black background and white text',
    offerTitle: '20% Off on Rides',
    description: 'Save on your commute to ThinkSync locations with exclusive Uber discount',
    discount: '20% OFF',
    category: 'Transportation'
  },
  {
    id: '3',
    partnerName: 'Swiggy',
    partnerLogo: "https://img.rocket.new/generatedImages/rocket_gen_img_142ccba44-1764663452443.png",
    partnerLogoAlt: 'Swiggy food delivery logo with orange background',
    offerTitle: 'Lunch Delivery Discount',
    description: 'Order lunch at your workspace with special member pricing',
    discount: '₹100 OFF',
    category: 'Food Delivery'
  },
  {
    id: '4',
    partnerName: 'HP Store',
    partnerLogo: "https://img.rocket.new/generatedImages/rocket_gen_img_147b3e405-1769192018949.png",
    partnerLogoAlt: 'HP technology store logo with blue and white colors',
    offerTitle: 'Tech Accessories Discount',
    description: 'Upgrade your workspace setup with exclusive discounts on HP products',
    discount: '15% OFF',
    category: 'Technology'
  },
  {
    id: '5',
    partnerName: 'Cult.fit',
    partnerLogo: "https://img.rocket.new/generatedImages/rocket_gen_img_126a86ee8-1769192021499.png",
    partnerLogoAlt: 'Cult.fit fitness brand logo with red and black colors',
    offerTitle: 'Fitness Membership Deal',
    description: 'Stay healthy with discounted gym memberships for ThinkSync members',
    discount: '25% OFF',
    category: 'Health & Fitness'
  },
  {
    id: '6',
    partnerName: 'BookMyShow',
    partnerLogo: "https://img.rocket.new/generatedImages/rocket_gen_img_17287d337-1766049944152.png",
    partnerLogoAlt: 'BookMyShow entertainment logo with red background',
    offerTitle: 'Movie Tickets Discount',
    description: 'Unwind after work with special pricing on movie and event tickets',
    discount: '₹150 OFF',
    category: 'Entertainment'
  }];


  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="mx-auto max-w-9xl px-4 py-8 md:px-6 lg:px-8">
        <Breadcrumb />
        
        {/* Page Header */}
        <div className="mb-12 text-center">
          <h1 className="mb-4 font-heading text-4xl font-semibold text-foreground lg:text-5xl">
            Exclusive Offers & Coupons
          </h1>
          <p className="mx-auto max-w-2xl font-body text-lg text-muted-foreground">
            Discover amazing deals and save on your workspace bookings. Limited time offers available!
          </p>
        </div>

        <OffersInteractive
          categories={categories}
          coupons={coupons}
          partnerOffers={partnerOffers} />

      </main>
    </div>);

}