import Link from 'next/link';
import Icon from '@/components/ui/AppIcon';

interface Package {
  id: number;
  name: string;
  icon: string;
  description: string;
  price: number;
  duration: string;
  features: string[];
  popular: boolean;
  color: string;
}

const mockPackages: Package[] = [
  {
    id: 1,
    name: "Hourly Pass",
    icon: "ClockIcon",
    description: "Perfect for quick meetings or short work sessions",
    price: 150,
    duration: "per hour",
    features: [
      "Access to hot desks",
      "High-speed WiFi",
      "Complimentary beverages",
      "Meeting room access (₹200/hr)"
    ],
    popular: false,
    color: "from-blue-500/10 to-blue-600/10"
  },
  {
    id: 2,
    name: "Day Pass",
    icon: "SunIcon",
    description: "Full day access to all workspace amenities",
    price: 800,
    duration: "per day",
    features: [
      "9 AM to 6 PM access",
      "Dedicated desk space",
      "Unlimited tea & coffee",
      "1 hour meeting room",
      "Printing credits (50 pages)"
    ],
    popular: true,
    color: "from-primary/10 to-accent/10"
  },
  {
    id: 3,
    name: "Weekly Pass",
    icon: "CalendarDaysIcon",
    description: "Ideal for short-term projects and freelancers",
    price: 4500,
    duration: "per week",
    features: [
      "7 days unlimited access",
      "Reserved desk option",
      "All-day refreshments",
      "5 hours meeting room",
      "Locker facility",
      "Networking events"
    ],
    popular: false,
    color: "from-green-500/10 to-green-600/10"
  },
  {
    id: 4,
    name: "Monthly Membership",
    icon: "CalendarIcon",
    description: "Best value for regular co-workers",
    price: 12000,
    duration: "per month",
    features: [
      "24/7 access available",
      "Fixed dedicated desk",
      "Unlimited refreshments",
      "20 hours meeting room",
      "Personal locker",
      "Mail handling service",
      "Priority event access"
    ],
    popular: true,
    color: "from-secondary/10 to-secondary/20"
  },
  {
    id: 5,
    name: "Flex Pass",
    icon: "BoltIcon",
    description: "Flexible credits for on-demand usage",
    price: 5000,
    duration: "10 days/month",
    features: [
      "Use any 10 days/month",
      "Valid for 3 months",
      "Hot desk access",
      "WiFi & refreshments",
      "Meeting room credits",
      "Multi-location access"
    ],
    popular: false,
    color: "from-purple-500/10 to-purple-600/10"
  },
  {
    id: 6,
    name: "Corporate Plan",
    icon: "BuildingOfficeIcon",
    description: "Customized solutions for teams",
    price: 8000,
    duration: "per seat/month",
    features: [
      "Minimum 5 seats",
      "Private cabin options",
      "Dedicated account manager",
      "Unlimited meeting rooms",
      "Custom branding",
      "Invoicing & reporting",
      "Team collaboration tools"
    ],
    popular: false,
    color: "from-orange-500/10 to-orange-600/10"
  }
];

const MembershipPackages = () => {
  return (
    <section className="bg-gradient-to-b from-background to-muted/30 px-4 py-12 sm:py-16 md:py-20">
      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="mb-8 text-center sm:mb-12">
          <div className="mb-2 inline-flex items-center space-x-2 rounded-full bg-secondary/10 px-3 py-1 sm:mb-3 sm:px-4 sm:py-1.5">
            <Icon name="TicketIcon" size={14} className="text-secondary sm:h-4 sm:w-4" variant="solid" />
            <span className="font-caption text-xs font-medium text-secondary sm:text-sm">Flexible Plans</span>
          </div>
          <h2 className="mb-3 text-2xl font-bold text-foreground sm:mb-4 sm:text-3xl md:text-4xl">
            Membership Packages
          </h2>
          <p className="mx-auto max-w-2xl px-4 font-body text-base text-muted-foreground sm:text-lg">
            Choose the perfect plan that fits your work style and budget. All prices include GST.
          </p>
        </div>

        {/* Packages Grid */}
        <div className="grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {mockPackages.map((pkg) => (
            <div
              key={pkg.id}
              className={`group relative overflow-hidden rounded-xl bg-card shadow-warm-md transition-smooth hover:shadow-warm-xl ${
                pkg.popular ? 'ring-2 ring-primary' : ''
              }`}
            >
              {/* Popular Badge */}
              {pkg.popular && (
                <div className="absolute right-3 top-3 z-10 rounded-full bg-primary px-2.5 py-0.5 sm:right-4 sm:top-4 sm:px-3 sm:py-1">
                  <span className="font-caption text-xs font-medium text-primary-foreground">Most Popular</span>
                </div>
              )}

              {/* Gradient Background */}
              <div className={`absolute inset-0 bg-gradient-to-br ${pkg.color} opacity-50`} />

              <div className="relative p-4 sm:p-6">
                {/* Icon */}
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 sm:mb-4 sm:h-14 sm:w-14">
                  <Icon name={pkg.icon as any} size={24} className="text-primary sm:h-7 sm:w-7" variant="solid" />
                </div>

                {/* Package Info */}
                <h3 className="mb-1.5 font-heading text-xl font-semibold text-foreground sm:mb-2 sm:text-2xl">
                  {pkg.name}
                </h3>
                <p className="mb-3 font-body text-xs text-muted-foreground sm:mb-4 sm:text-sm">
                  {pkg.description}
                </p>

                {/* Pricing */}
                <div className="mb-4 border-b border-border pb-4 sm:mb-6 sm:pb-6">
                  <div className="flex items-baseline space-x-1.5 sm:space-x-2">
                    <span className="font-heading text-3xl font-bold text-primary sm:text-4xl">
                      ₹{pkg.price.toLocaleString('en-IN')}
                    </span>
                    <span className="font-caption text-xs text-muted-foreground sm:text-sm">
                      {pkg.duration}
                    </span>
                  </div>
                </div>

                {/* Features */}
                <ul className="mb-4 space-y-2 sm:mb-6 sm:space-y-3">
                  {pkg.features.map((feature, index) => (
                    <li key={index} className="flex items-start space-x-2 sm:space-x-3">
                      <Icon
                        name="CheckCircleIcon"
                        size={16}
                        className="mt-0.5 flex-shrink-0 text-success sm:h-4.5 sm:w-4.5"
                        variant="solid"
                      />
                      <span className="font-body text-xs text-foreground sm:text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>

                {/* CTA Button */}
                <Link
                  href="/pricing-plans"
                  className={`flex w-full items-center justify-center space-x-1.5 rounded-lg px-4 py-2.5 font-body text-xs font-medium transition-smooth focus:outline-none focus:ring-3 focus:ring-ring focus:ring-offset-2 sm:space-x-2 sm:px-6 sm:py-3 sm:text-sm ${
                    pkg.popular
                      ? 'bg-primary text-primary-foreground shadow-warm-md hover:scale-[0.97] hover:shadow-warm-lg'
                      : 'border border-border bg-background text-foreground hover:bg-muted'
                  }`}
                >
                  <span>View Details</span>
                  <Icon name="ArrowRightIcon" size={14} className="sm:h-4 sm:w-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="mt-8 rounded-xl bg-card p-6 text-center shadow-warm-md sm:mt-12 sm:p-8">
          <h3 className="mb-2 font-heading text-xl font-semibold text-foreground sm:mb-3 sm:text-2xl">
            Need a Custom Plan?
          </h3>
          <p className="mb-4 font-body text-sm text-muted-foreground sm:mb-6 sm:text-base">
            Contact our team to discuss enterprise solutions and volume discounts
          </p>
          <Link
            href="/contact-form"
            className="inline-flex items-center space-x-2 rounded-lg border-2 border-primary px-5 py-2.5 font-body text-sm font-medium text-primary transition-smooth hover:bg-primary hover:text-primary-foreground focus:outline-none focus:ring-3 focus:ring-ring focus:ring-offset-2 sm:px-6 sm:py-3 sm:text-base"
          >
            <Icon name="ChatBubbleLeftRightIcon" size={16} className="sm:h-4.5 sm:w-4.5" />
            <span>Contact Sales</span>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default MembershipPackages;