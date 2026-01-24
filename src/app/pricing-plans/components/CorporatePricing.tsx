import Icon from '@/components/ui/AppIcon';

interface CorporateBenefit {
  icon: string;
  title: string;
  description: string;
}

interface CorporatePricingProps {
  benefits: CorporateBenefit[];
}

const CorporatePricing = ({ benefits }: CorporatePricingProps) => {
  return (
    <div className="rounded-xl bg-gradient-to-br from-secondary/10 via-card to-primary/10 p-8 shadow-warm-lg lg:p-12">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mb-4 inline-flex items-center space-x-2 rounded-full bg-secondary/10 px-4 py-2">
            <Icon name="BuildingOffice2Icon" size={20} variant="solid" className="text-secondary" />
            <span className="font-caption text-sm font-medium text-secondary">
              Enterprise Solutions
            </span>
          </div>
          <h2 className="mb-4 font-heading text-3xl font-semibold text-foreground lg:text-4xl">
            Corporate Workspace Solutions
          </h2>
          <p className="mx-auto max-w-2xl font-body text-base text-muted-foreground lg:text-lg">
            Flexible workspace solutions designed for growing teams and enterprises. Get custom pricing, dedicated support, and exclusive benefits.
          </p>
        </div>

        {/* Benefits Grid */}
        <div className="mb-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {benefits.map((benefit, index) => (
            <div
              key={index}
              className="flex flex-col items-center space-y-3 rounded-lg bg-card p-6 text-center shadow-warm-sm transition-smooth hover:shadow-warm-md"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <Icon
                  name={benefit.icon as any}
                  size={24}
                  variant="solid"
                  className="text-primary"
                />
              </div>
              <h3 className="font-heading text-lg font-semibold text-foreground">
                {benefit.title}
              </h3>
              <p className="font-body text-sm text-muted-foreground">
                {benefit.description}
              </p>
            </div>
          ))}
        </div>

        {/* CTA Section */}
        <div className="flex flex-col items-center space-y-4 rounded-lg bg-card p-6 text-center shadow-warm-md lg:p-8">
          <h3 className="font-heading text-xl font-semibold text-foreground lg:text-2xl">
            Ready to Scale Your Workspace?
          </h3>
          <p className="max-w-xl font-body text-sm text-muted-foreground lg:text-base">
            Contact our enterprise team to discuss custom pricing, bulk bookings, and tailored solutions for your organization.
          </p>
          <div className="flex flex-col space-y-3 sm:flex-row sm:space-x-4 sm:space-y-0">
            <button
              type="button"
              className="flex h-12 items-center justify-center space-x-2 rounded-lg bg-primary px-8 font-body text-base font-medium text-primary-foreground shadow-warm-md transition-smooth hover:scale-[0.97] hover:shadow-warm-lg focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 active:scale-95"
            >
              <Icon name="PhoneIcon" size={18} />
              <span>Schedule a Call</span>
            </button>
            <button
              type="button"
              className="flex h-12 items-center justify-center space-x-2 rounded-lg border-2 border-border bg-card px-8 font-body text-base font-medium text-foreground shadow-warm-sm transition-smooth hover:bg-muted focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
            >
              <Icon name="EnvelopeIcon" size={18} />
              <span>Email Sales Team</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CorporatePricing;