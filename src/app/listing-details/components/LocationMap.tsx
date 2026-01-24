import Icon from '@/components/ui/AppIcon';

interface LocationMapProps {
  address: string;
  latitude: number;
  longitude: number;
  directions: string;
}

const LocationMap = ({ address, latitude, longitude, directions }: LocationMapProps) => {
  return (
    <div className="space-y-6">
      <h2 className="font-heading text-2xl font-semibold text-foreground">
        Location & Directions
      </h2>

      <div className="grid gap-6 lg:grid-cols-[1fr,400px]">
        {/* Map */}
        <div className="overflow-hidden rounded-xl border border-border shadow-warm-md">
          <div className="aspect-[16/10] w-full">
            <iframe
              width="100%"
              height="100%"
              loading="lazy"
              title={address}
              referrerPolicy="no-referrer-when-downgrade"
              src={`https://www.google.com/maps?q=${latitude},${longitude}&z=15&output=embed`}
              className="border-0"
            />
          </div>
        </div>

        {/* Location Details */}
        <div className="space-y-4">
          <div className="rounded-xl border border-border bg-card p-6 shadow-warm-sm">
            <div className="mb-4 flex items-start space-x-3">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10">
                <Icon name="MapPinIcon" size={20} className="text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="mb-2 font-body text-base font-medium text-foreground">
                  Address
                </h3>
                <p className="font-body text-sm leading-relaxed text-muted-foreground">
                  {address}
                </p>
              </div>
            </div>

            <div className="mb-4 flex items-start space-x-3">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10">
                <Icon name="MapIcon" size={20} className="text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="mb-2 font-body text-base font-medium text-foreground">
                  How to Reach
                </h3>
                <p className="font-body text-sm leading-relaxed text-muted-foreground">
                  {directions}
                </p>
              </div>
            </div>

            <button className="flex w-full items-center justify-center space-x-2 rounded-lg bg-primary px-6 py-3 font-body text-base font-medium text-primary-foreground shadow-warm-md transition-smooth hover:scale-[0.98] hover:shadow-warm-lg focus:outline-none focus:ring-3 focus:ring-ring focus:ring-offset-2 active:scale-95">
              <Icon name="MapIcon" size={20} />
              <span>Get Directions</span>
            </button>
          </div>

          {/* Nearby Landmarks */}
          <div className="rounded-xl border border-border bg-card p-6 shadow-warm-sm">
            <h3 className="mb-4 font-body text-base font-medium text-foreground">
              Nearby Landmarks
            </h3>
            <ul className="space-y-3">
              {[
                'Metro Station - 500m',
                'Bus Stop - 200m',
                'Shopping Mall - 1.2km',
                'Restaurant Area - 300m',
              ].map((landmark, index) => (
                <li key={index} className="flex items-center space-x-2">
                  <Icon
                    name="MapPinIcon"
                    size={16}
                    className="flex-shrink-0 text-primary"
                  />
                  <span className="font-body text-sm text-muted-foreground">
                    {landmark}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LocationMap;