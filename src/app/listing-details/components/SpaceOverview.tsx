import Icon from '@/components/ui/AppIcon';

interface SpaceDetails {
  location: string;
  capacity: string;
  operatingHours: string;
  spaceType: string;
  area: string;
}

interface SpaceOverviewProps {
  details: SpaceDetails;
  description: string;
}

const SpaceOverview = ({ details, description }: SpaceOverviewProps) => {
  const overviewItems = [
    { icon: 'MapPinIcon', label: 'Location', value: details.location },
    { icon: 'UsersIcon', label: 'Capacity', value: details.capacity },
    { icon: 'ClockIcon', label: 'Operating Hours', value: details.operatingHours },
    { icon: 'BuildingOfficeIcon', label: 'Space Type', value: details.spaceType },
    { icon: 'Square3Stack3DIcon', label: 'Area', value: details.area },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="mb-4 font-heading text-2xl font-semibold text-foreground">
          Space Overview
        </h2>
        <p className="font-body text-base leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {overviewItems.map((item) => (
          <div
            key={item.label}
            className="flex items-start space-x-3 rounded-lg bg-muted/50 p-4"
          >
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <Icon name={item.icon as any} size={20} className="text-primary" />
            </div>
            <div className="flex-1">
              <p className="font-caption text-sm font-medium text-muted-foreground">
                {item.label}
              </p>
              <p className="mt-1 font-body text-base font-medium text-foreground">
                {item.value}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SpaceOverview;