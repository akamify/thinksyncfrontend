"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Share2, X } from "lucide-react";
import { getCompareData } from "@/lib/api";
import { useSpaceStore } from "@/store/useSpaceStore";
import {
  formatCurrency,
  getLocationLabel,
  getPrimaryImage,
} from "@/utils/workspaceExperience";

const FALLBACK_IMAGE = "/assets/images/no_image.png";

function formatValue(value) {
  if (Array.isArray(value)) {
    if (!value.length) return "-";
    return (
      <ul className="list-disc space-y-1 pl-4">
        {value.slice(0, 8).map((item, index) => (
          <li key={`${item}-${index}`}>{item}</li>
        ))}
      </ul>
    );
  }

  if (value === null || value === undefined || value === "") return "-";
  return String(value);
}

function CompareFallback() {
  return <main className="min-h-screen bg-white px-4 py-8 lg:px-8" />;
}

function ComparePageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const ids = useMemo(
    () => String(searchParams.get("ids") || "").split(",").filter(Boolean),
    [searchParams]
  );
  const removeCompareItem = useSpaceStore((state) => state.removeCompareItem);

  const [payload, setPayload] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      if (ids.length < 2) {
        setLoading(false);
        setError("Select at least two spaces to compare.");
        return;
      }

      try {
        setLoading(true);
        setError("");
        const response = await getCompareData(ids);
        setPayload(response?.data || null);
      } catch (err) {
        setError(err?.response?.data?.message || err?.message || "Failed to load comparison.");
        setPayload(null);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [ids]);

  const spaces = payload?.spaces || [];
  const rows = payload?.rows || [];

  const removeSpace = (spaceId) => {
    removeCompareItem(spaceId);
    const nextIds = ids.filter((id) => id !== String(spaceId));
    if (nextIds.length < 2) {
      router.push("/");
      return;
    }
    router.replace(`/compare?ids=${encodeURIComponent(nextIds.join(","))}`);
  };

  const shareComparison = async () => {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ title: "Workspace comparison", url });
      return;
    }
    await navigator.clipboard.writeText(url);
  };

  return (
    <main className="min-h-screen bg-white px-4 py-8 lg:px-8">
      <div className="mx-auto max-w-screen-2xl">
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => router.back()}
              className="grid h-12 w-12 place-items-center rounded-full border border-slate-200 text-slate-700 transition hover:bg-slate-50"
              aria-label="Go back"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#2F2DBF]">
                {payload?.categoryLabel || "Workspace"} comparison
              </p>
              <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">
                Compare Workspaces
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={shareComparison}
            className="inline-flex items-center justify-center gap-2 bg-[#2F2DBF] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#2624a8]"
          >
            <Share2 className="h-4 w-4" />
            Share Comparison
          </button>
        </div>

        {loading ? (
          <div className="rounded-[28px] border border-slate-200 bg-slate-50 p-10 text-sm font-semibold text-slate-500">
            Loading comparison...
          </div>
        ) : error ? (
          <div className="rounded-[28px] border border-rose-200 bg-rose-50 p-10">
            <p className="text-lg font-bold text-rose-700">{error}</p>
            <Link href="/" className="mt-4 inline-flex font-bold text-[#2F2DBF]">
              Browse spaces
            </Link>
          </div>
        ) : (
          <div className="overflow-hidden border border-slate-200">
            <div
              className="grid min-w-[900px]"
              style={{
                gridTemplateColumns: `260px repeat(${spaces.length}, minmax(260px, 1fr))`,
              }}
            >
              <div className="border-r border-slate-200 bg-slate-50 p-6" />
              {spaces.map((space) => (
                <div key={space._id} className="relative border-r border-slate-200 bg-slate-50 p-6 last:border-r-0">
                  <button
                    type="button"
                    onClick={() => removeSpace(space._id)}
                    className="absolute right-4 top-4 grid h-9 w-9 place-items-center text-slate-500 transition hover:bg-white hover:text-slate-900"
                    aria-label={`Remove ${space.name}`}
                  >
                    <X className="h-5 w-5" />
                  </button>
                  <div className="flex gap-3 pr-10">
                    <div className="relative h-16 w-24 shrink-0 overflow-hidden bg-slate-200">
                      <Image
                        src={getPrimaryImage(space) || FALLBACK_IMAGE}
                        alt={space.name || "Workspace"}
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <h2 className="truncate text-lg font-black text-slate-950">
                        {space.name}
                      </h2>
                      <p className="mt-1 line-clamp-2 text-sm text-slate-600">
                        {getLocationLabel(space)}
                      </p>
                    </div>
                  </div>
                  <div className="mt-5">
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
                      Quoted price
                    </p>
                    <p className="mt-1 text-2xl font-black text-slate-950">
                      {space?.comparison?.price
                        ? formatCurrency(space.comparison.price, space.comparison.currency)
                        : "-"}
                    </p>
                  </div>
                  <Link
                    href={space?.slug ? `/space/${space.slug}` : "#"}
                    className="mt-5 inline-flex w-full justify-center border border-[#2F2DBF] px-5 py-3 text-sm font-bold text-[#2F2DBF] transition hover:bg-[#2F2DBF] hover:text-white"
                  >
                    Get Quote
                  </Link>
                </div>
              ))}

              {rows.map((row) => (
                <div key={row.key} className="contents">
                  <div className="border-r border-t border-slate-200 bg-white p-6 text-sm font-bold text-slate-700">
                    {row.label}
                  </div>
                  {spaces.map((space) => (
                    <div
                      key={`${space._id}-${row.key}`}
                      className="border-r border-t border-slate-200 bg-white p-6 text-sm leading-6 text-slate-700 last:border-r-0"
                    >
                      {formatValue(space?.comparison?.[row.key])}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default function ComparePage() {
  return (
    <Suspense fallback={<CompareFallback />}>
      <ComparePageContent />
    </Suspense>
  );
}
