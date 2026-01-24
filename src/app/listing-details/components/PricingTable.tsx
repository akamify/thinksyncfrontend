import Icon from '@/components/ui/AppIcon';

interface PricingPlan {
  id: number;
  type: string;
  price: number;
  gst: number;
  total: number;
  features: string[];
  popular?: boolean;
}

interface PricingTableProps {
  plans: PricingPlan[];
}

const PricingTable = ({ plans }: PricingTableProps) => {
  return (
    <div className="space-y-6">
      <h2 className="font-heading text-2xl font-semibold text-foreground">
        Pricing Plans
      </h2>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className={`relative overflow-hidden rounded-xl border bg-card p-6 shadow-warm-md transition-smooth hover:shadow-warm-lg ${
              plan.popular
                ? 'border-primary ring-2 ring-primary ring-offset-2' :'border-border'
            }`}
          >
            {plan.popular && (
              <div className="absolute right-4 top-4 rounded-full bg-primary px-3 py-1 font-caption text-xs font-medium text-primary-foreground">
                Popular
              </div>
            )}

            <div className="mb-6">
              <h3 className="mb-2 font-heading text-xl font-semibold text-foreground">
                {plan.type}
              </h3>
              <div className="flex items-baseline space-x-2">
                <span className="font-heading text-3xl font-bold text-primary">
                  ₹{plan.price.toLocaleString('en-IN')}
                </span>
                <span className="font-caption text-sm text-muted-foreground">
                  + GST
                </span>
              </div>
              <div className="mt-2 space-y-1">
                <p className="font-caption text-sm text-muted-foreground">
                  GST (18%): ₹{plan.gst.toLocaleString('en-IN')}
                </p>
                <p className="font-body text-base font-medium text-foreground">
                  Total: ₹{plan.total.toLocaleString('en-IN')}
                </p>
              </div>
            </div>

            <ul className="mb-6 space-y-3">
              {plan.features.map((feature, index) => (
                <li key={index} className="flex items-start space-x-2">
                  <Icon
                    name="CheckCircleIcon"
                    size={20}
                    className="mt-0.5 flex-shrink-0 text-success"
                    variant="solid"
                  />
                  <span className="font-body text-sm text-foreground">
                    {feature}
                  </span>
                </li>
              ))}
            </ul>

            <button className="w-full rounded-lg bg-primary px-6 py-3 font-body text-base font-medium text-primary-foreground shadow-warm-md transition-smooth hover:scale-[0.98] hover:shadow-warm-lg focus:outline-none focus:ring-3 focus:ring-ring focus:ring-offset-2 active:scale-95">
              Select Plan
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PricingTable;