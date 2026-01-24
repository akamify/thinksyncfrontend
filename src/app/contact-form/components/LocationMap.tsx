const LocationMap = () => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="mb-2 font-heading text-2xl font-semibold text-foreground">
          Find Us Here
        </h2>
        <p className="font-body text-base text-muted-foreground">
          Visit our office in the heart of Gurgaon's business district.
        </p>
      </div>
      <div className="overflow-hidden rounded-xl border border-border shadow-warm-md">
        <div className="relative h-64 w-full bg-muted sm:h-80 md:h-96 lg:h-[400px]">
          <iframe
            width="100%"
            height="100%"
            loading="lazy"
            title="ThinkSync Office Location"
            referrerPolicy="no-referrer-when-downgrade"
            src="https://www.google.com/maps?q=28.4950,77.0890&z=15&output=embed"
            className="border-0"
          />
        </div>
      </div>
      {/* Nearby Landmarks */}
      <div className="rounded-xl border border-border bg-card p-6">
        <h3 className="mb-4 font-heading text-lg font-semibold text-foreground">
          Nearby Landmarks
        </h3>
        <div className="space-y-3">
          {[
            { name: 'DLF Cyber Hub', distance: '200m walk' },
            { name: 'Cyber City Metro Station', distance: '500m walk' },
            { name: 'Ambience Mall', distance: '1.2 km' },
            { name: 'Kingdom of Dreams', distance: '2.5 km' }
          ]?.map((landmark, index) => (
            <div
              key={index}
              className="flex items-center justify-between border-b border-border pb-3 last:border-0 last:pb-0"
            >
              <span className="font-body text-sm text-foreground">
                {landmark?.name}
              </span>
              <span className="font-caption text-xs text-muted-foreground">
                {landmark?.distance}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LocationMap;