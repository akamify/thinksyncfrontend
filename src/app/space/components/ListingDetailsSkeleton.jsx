function SkeletonBlock({ className = '' }) {
  return <div className={`animate-pulse rounded-2xl bg-slate-200/80 ${className}`} />;
}

function PillSkeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-full bg-slate-200/80 ${className}`} />;
}

function ResourceCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-[26px] border border-slate-200 bg-white shadow-sm">
      <SkeletonBlock className="h-44 rounded-none" />
      <div className="space-y-4 p-5">
        <PillSkeleton className="h-3 w-28" />
        <SkeletonBlock className="h-6 w-36" />
        <SkeletonBlock className="h-5 w-24" />
        <SkeletonBlock className="h-11 rounded-2xl" />
      </div>
    </div>
  );
}

function BookingCardSkeleton() {
  return (
    <div className="rounded-[32px] border border-slate-200 bg-white p-5 shadow-sm">
      <div className="rounded-[28px] border border-slate-200 bg-slate-50 p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-3">
            <SkeletonBlock className="h-7 w-36" />
            <PillSkeleton className="h-3 w-24" />
            <PillSkeleton className="h-3 w-32" />
          </div>
          <PillSkeleton className="h-12 w-28" />
        </div>
        <SkeletonBlock className="mt-8 h-10 w-44" />
        <div className="mt-8 grid grid-cols-4 gap-2 rounded-2xl bg-white p-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <PillSkeleton key={index} className="h-10" />
          ))}
        </div>
      </div>

      <div className="mt-4 rounded-[24px] border border-slate-200 bg-slate-50 p-5">
        <div className="flex items-center justify-between">
          <div className="space-y-3">
            <PillSkeleton className="h-3 w-28" />
            <SkeletonBlock className="h-8 w-28" />
            <SkeletonBlock className="h-4 w-52" />
          </div>
          <SkeletonBlock className="h-24 w-28 rounded-[22px]" />
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <SkeletonBlock className="h-14 rounded-2xl" />
        <SkeletonBlock className="h-14 rounded-2xl" />
      </div>
      <PillSkeleton className="ml-auto mt-5 h-4 w-28" />
    </div>
  );
}

export default function ListingDetailsSkeleton() {
  return (
    <div
      className="relative mx-auto w-full max-w-screen-2xl px-4 pb-10 pt-2 lg:px-8 xl:pb-14"
      role="status"
      aria-live="polite"
      aria-label="Loading space details"
    >
      <span className="sr-only">Loading space details...</span>

      <div className="space-y-8 xl:space-y-10">
        <section className="space-y-4">
          <div className="hidden gap-2 lg:flex">
            <PillSkeleton className="h-4 w-16" />
            <PillSkeleton className="h-4 w-24" />
            <PillSkeleton className="h-4 w-20" />
          </div>

          <div className="space-y-4">
            <SkeletonBlock className="h-11 w-full max-w-3xl" />
            <div className="flex flex-wrap gap-3">
              <PillSkeleton className="h-5 w-36" />
              <PillSkeleton className="h-5 w-28" />
              <PillSkeleton className="h-5 w-24" />
            </div>
          </div>

          <div className="lg:hidden">
            <SkeletonBlock className="aspect-[4/3] w-full rounded-[28px]" />
          </div>

          <div className="hidden overflow-hidden rounded-[32px] lg:grid lg:h-[430px] lg:grid-cols-[1.25fr_1fr] lg:gap-2">
            <SkeletonBlock className="h-full rounded-none" />
            <div className="grid grid-cols-2 gap-2">
              {Array.from({ length: 4 }).map((_, index) => (
                <SkeletonBlock key={index} className="h-full rounded-none" />
              ))}
            </div>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px] xl:items-start">
          <div className="min-w-0 space-y-6">
            <div className="rounded-[32px] border border-slate-200 bg-white p-5 shadow-sm">
              <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
                <div className="space-y-4">
                  <PillSkeleton className="h-4 w-32" />
                  <SkeletonBlock className="h-8 w-64 max-w-full" />
                  <SkeletonBlock className="h-4 w-full max-w-2xl" />
                  <SkeletonBlock className="h-4 w-10/12" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {Array.from({ length: 4 }).map((_, index) => (
                    <SkeletonBlock key={index} className="h-20 rounded-[22px]" />
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-[32px] border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
                <div className="flex gap-2">
                  <PillSkeleton className="h-10 w-16" />
                  <PillSkeleton className="h-10 w-28" />
                  <PillSkeleton className="h-10 w-32" />
                </div>
                <PillSkeleton className="h-10 w-32" />
              </div>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 3 }).map((_, index) => (
                  <ResourceCardSkeleton key={index} />
                ))}
              </div>
            </div>

            <div className="rounded-[32px] border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-3">
                  <PillSkeleton className="h-4 w-44" />
                  <SkeletonBlock className="h-8 w-72 max-w-full" />
                </div>
                <div className="flex gap-2">
                  <PillSkeleton className="h-11 w-24" />
                  <PillSkeleton className="h-11 w-24" />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 8 }).map((_, index) => (
                  <SkeletonBlock key={index} className="h-16 rounded-2xl" />
                ))}
              </div>
            </div>

            <div className="rounded-[32px] border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-5 flex gap-2">
                <PillSkeleton className="h-10 w-16" />
                <PillSkeleton className="h-10 w-24" />
                <PillSkeleton className="h-10 w-20" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, index) => (
                  <ResourceCardSkeleton key={index} />
                ))}
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <SkeletonBlock className="h-72 rounded-[32px]" />
              <SkeletonBlock className="h-72 rounded-[32px]" />
            </div>
          </div>

          <aside className="hidden xl:block xl:sticky xl:top-[132px]">
            <BookingCardSkeleton />
          </aside>
        </section>

        <section className="space-y-5 sm:space-y-8">
          <SkeletonBlock className="h-52 rounded-[30px]" />
          <SkeletonBlock className="h-64 rounded-[30px]" />
        </section>
      </div>
    </div>
  );
}
