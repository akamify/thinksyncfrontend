"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { GitCompareArrows, MapPin, X } from "lucide-react";
import { getInventoryCategoryLabel, getLocationLabel, getPrimaryImage } from "@/utils/workspaceExperience";

const FALLBACK_IMAGE = "/assets/images/no_image.png";

function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

export default function CompareTray({
  items = [],
  onRemove,
  onClear,
  className = "",
}) {
  const router = useRouter();

  if (!items.length) return null;

  const categoryLabel = getInventoryCategoryLabel(items[0]);
  const canCompare = items.length >= 2;

  const handleCompare = () => {
    if (!canCompare) return;
    const ids = items.map((item) => item?._id || item?.id).filter(Boolean).join(",");
    router.push(`/compare?ids=${encodeURIComponent(ids)}`);
  };

  return (
    <div
      className={cn(
        "fixed inset-x-0 bottom-0 z-[120] border-t border-slate-200 bg-white/95 shadow-[0_-18px_60px_rgba(15,23,42,0.16)] backdrop-blur-xl",
        className
      )}
    >
      <div className="mx-auto flex max-w-screen-2xl flex-col gap-3 px-4 py-3 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="min-w-0 flex-1">
          <div className="mb-2 flex items-center justify-between gap-3 lg:hidden">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
              Compare {categoryLabel}
            </p>
            <button
              type="button"
              onClick={onClear}
              className="text-sm font-semibold text-slate-500"
            >
              Clear
            </button>
          </div>

          <div className="flex gap-3 overflow-x-auto pb-1">
            {items.map((item) => {
              const id = item?._id || item?.id;
              return (
                <div
                  key={id}
                  className="flex min-w-[260px] max-w-[320px] items-center gap-3 border border-slate-200 bg-slate-50 px-3 py-2"
                >
                  <div className="relative h-12 w-16 shrink-0 overflow-hidden bg-slate-200">
                    <Image
                      src={getPrimaryImage(item) || FALLBACK_IMAGE}
                      alt={item?.name || "Workspace"}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-slate-950">
                      {item?.name || "Workspace"}
                    </p>
                    <p className="mt-1 flex items-center gap-1 truncate text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{getLocationLabel(item) || "Location unavailable"}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemove?.(id)}
                    className="grid h-8 w-8 shrink-0 place-items-center text-slate-500 transition hover:bg-white hover:text-slate-900"
                    aria-label={`Remove ${item?.name || "workspace"} from compare`}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3 lg:min-w-[360px] lg:justify-end">
          <div className="hidden min-w-0 text-right lg:block">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
              Compare {categoryLabel}
            </p>
            <p className="mt-1 text-sm text-slate-600">
              {items.length} selected, same category only
            </p>
          </div>
          <button
            type="button"
            onClick={onClear}
            className="h-12 flex-1 border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 lg:flex-none"
          >
            Clear All
          </button>
          <button
            type="button"
            onClick={handleCompare}
            disabled={!canCompare}
            className="inline-flex h-12 flex-1 items-center justify-center gap-2 bg-[#2F2DBF] px-6 text-sm font-bold text-white transition hover:bg-[#2624a8] disabled:cursor-not-allowed disabled:bg-slate-300 lg:flex-none"
          >
            <GitCompareArrows className="h-4 w-4" />
            Compare Now
          </button>
        </div>
      </div>
    </div>
  );
}

