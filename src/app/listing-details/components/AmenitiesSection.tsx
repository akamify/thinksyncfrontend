import Icon from '@/components/ui/AppIcon';

interface Amenity {
  id: number;
  name: string;
  icon: string;
  category: string;
}

interface AmenitiesSectionProps {
  amenities: Amenity[];
}

const AmenitiesSection = ({ amenities }: AmenitiesSectionProps) => {
  const categories = Array.from(new Set(amenities.map((a) => a.category)));

  return (
    <div className="space-y-6">
      <h2 className="font-heading text-2xl font-semibold text-foreground">
        Amenities & Features [Include]
      </h2>

      <div className="space-y-6">
        {categories.map((category) => (
          <div key={category}>
            <h3 className="mb-4 font-body text-lg font-medium text-foreground">
              {category}
            </h3>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {amenities
                .filter((amenity) => amenity.category === category)
                .map((amenity) => (
                  <div
                    key={amenity.id}
                    className="flex items-center space-x-3 rounded-lg border border-border bg-card p-3 transition-smooth hover:border-primary/30 hover:bg-primary/5"
                  >
                    <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10">
                      <Icon
                        name={amenity.icon as any}
                        size={18}
                        className="text-primary"
                      />
                    </div>
                    <span className="font-body text-sm font-medium text-foreground">
                      {amenity.name}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AmenitiesSection;