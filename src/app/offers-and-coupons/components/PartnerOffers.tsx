import AppImage from '@/components/ui/AppImage';
import Icon from '@/components/ui/AppIcon';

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

interface PartnerOffersProps {
  offers: PartnerOffer[];
}

export default function PartnerOffers({ offers }: PartnerOffersProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-2xl font-semibold text-foreground lg:text-3xl">
          Partner Offers
        </h2>
        <Icon name="BuildingStorefrontIcon" size={32} className="text-primary" variant="solid" />
      </div>
      <p className="font-body text-base text-muted-foreground">
        Exclusive deals from our trusted partners to enhance your workspace experience
      </p>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {offers.map((offer) => (
          <div
            key={offer.id}
            className="group rounded-xl border border-border bg-card p-6 shadow-warm-md transition-smooth hover:shadow-warm-lg"
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="h-12 w-12 overflow-hidden rounded-lg bg-muted p-2">
                <AppImage
                  src={offer.partnerLogo}
                  alt={offer.partnerLogoAlt}
                  className="h-full w-full object-contain"
                />
              </div>
              <span className="rounded-full bg-success/10 px-3 py-1 font-caption text-xs font-medium text-success">
                {offer.discount}
              </span>
            </div>
            <h3 className="mb-2 font-heading text-lg font-semibold text-foreground">
              {offer.offerTitle}
            </h3>
            <p className="mb-3 font-body text-sm text-muted-foreground">
              {offer.description}
            </p>
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-secondary/10 px-3 py-1 font-caption text-xs text-secondary">
                {offer.category}
              </span>
              <button className="flex items-center space-x-1 font-caption text-sm font-medium text-primary transition-smooth hover:text-primary/80">
                <span>Learn More</span>
                <Icon name="ArrowRightIcon" size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}