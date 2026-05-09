"use client";

import { useMemo } from "react";
import { LocateFixed, MapPinned, MoveUpRight } from "lucide-react";

import { getLocationLabel, getSpaceCoordinates } from "@/utils/workspaceExperience";

function buildMapLink(space) {
  const coords = getSpaceCoordinates(space);

  if (coords) {
    return `https://maps.google.com/maps?q=${coords.lat},${coords.lng}`;
  }

  return `https://maps.google.com/maps?q=${encodeURIComponent(getLocationLabel(space) || space?.name || "workspace")}`;
}

function hashSeed(value) {
  let hash = 0;

  for (let index = 0; index < value.length; index += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(index);
    hash |= 0;
  }

  return Math.abs(hash);
}

function fallbackPoint(space, index, total) {
  const seed = hashSeed(`${space?.slug || space?.name || index}`);
  const spread = Math.max(total, 1);
  const arcBase = (index + 1) / (spread + 1);

  return {
    x: 18 + ((seed % 57) + arcBase * 24) % 64,
    y: 18 + (((Math.floor(seed / 17) % 51) + arcBase * 28) % 64),
    hasPreciseCoordinates: false,
  };
}

function buildPoints(spaces = []) {
  const withCoordinates = spaces
    .map((space, index) => ({
      space,
      coords: getSpaceCoordinates(space),
      index,
    }))
    .filter((item) => item.coords);

  const uniqueLatitudes = new Set(withCoordinates.map((item) => item.coords.lat));
  const uniqueLongitudes = new Set(withCoordinates.map((item) => item.coords.lng));
  const canNormalize = uniqueLatitudes.size > 1 || uniqueLongitudes.size > 1;

  if (!canNormalize) {
    return spaces.map((space, index) => ({
      space,
      ...fallbackPoint(space, index, spaces.length),
    }));
  }

  const latitudes = withCoordinates.map((item) => item.coords.lat);
  const longitudes = withCoordinates.map((item) => item.coords.lng);
  const minLat = Math.min(...latitudes);
  const maxLat = Math.max(...latitudes);
  const minLng = Math.min(...longitudes);
  const maxLng = Math.max(...longitudes);

  return spaces.map((space, index) => {
    const coords = getSpaceCoordinates(space);

    if (!coords) {
      return {
        space,
        ...fallbackPoint(space, index, spaces.length),
      };
    }

    const lngRange = maxLng - minLng || 1;
    const latRange = maxLat - minLat || 1;

    return {
      space,
      x: 18 + ((coords.lng - minLng) / lngRange) * 64,
      y: 78 - ((coords.lat - minLat) / latRange) * 58,
      hasPreciseCoordinates: true,
    };
  });
}

export default function ShortTermDiscoveryMap({
  spaces = [],
  activeSlug = null,
  hoveredSlug = null,
  onSelectSpace,
}) {
  const points = useMemo(() => buildPoints(spaces), [spaces]);
  const activePoint = useMemo(() => {
    return (
      points.find((point) => point.space?.slug === hoveredSlug) ||
      points.find((point) => point.space?.slug === activeSlug) ||
      points[0] ||
      null
    );
  }, [activeSlug, hoveredSlug, points]);

  if (!spaces.length) {
    return (
      <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-sm text-slate-500">Map becomes available once short-term inventory loads.</p>
      </div>
    );
  }

  const activeLocation = activePoint?.space || spaces[0];
  const panX = activePoint ? (50 - activePoint.x) * 0.6 : 0;
  const panY = activePoint ? (50 - activePoint.y) * 0.45 : 0;

  return (
    <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-sky-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-sky-700">
            <MapPinned className="h-3.5 w-3.5" />
            Discovery Map
          </div>
          <h3 className="mt-3 text-xl font-semibold tracking-tight text-slate-900">
            Browse by neighbourhood
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Hover cards to focus the matching marker. Click a marker to keep it active.
          </p>
        </div>

        {activePoint?.hasPreciseCoordinates ? (
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            <LocateFixed className="h-3.5 w-3.5" />
            Geo-matched
          </div>
        ) : (
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600">
            Fallback layout
          </div>
        )}
      </div>

      <div className="mt-5 overflow-hidden rounded-[26px] border border-slate-200 bg-[#eef6fb]">
        <div className="relative aspect-[4/5] min-h-[420px] overflow-hidden">
          <div
            className="absolute -inset-[16%] transition-transform duration-500 ease-out"
            style={{ transform: `translate(${panX}%, ${panY}%)` }}
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.9),transparent_32%),radial-gradient(circle_at_78%_12%,rgba(191,219,254,0.6),transparent_30%),linear-gradient(135deg,#e0f2fe,#f8fafc_40%,#dbeafe)]" />
            <div className="absolute inset-0 opacity-70">
              <div className="absolute left-[10%] top-[16%] h-[2px] w-[62%] rotate-[14deg] rounded-full bg-white/80" />
              <div className="absolute left-[28%] top-[36%] h-[2px] w-[58%] -rotate-[18deg] rounded-full bg-white/80" />
              <div className="absolute left-[12%] top-[66%] h-[2px] w-[52%] rotate-[8deg] rounded-full bg-white/80" />
              <div className="absolute left-[22%] top-[12%] h-[74%] w-[2px] rotate-[12deg] rounded-full bg-white/75" />
              <div className="absolute left-[58%] top-[8%] h-[80%] w-[2px] -rotate-[6deg] rounded-full bg-white/75" />
            </div>

            {points.map((point) => {
              const isActive =
                point.space?.slug === hoveredSlug || point.space?.slug === activeSlug || point === activePoint;

              return (
                <button
                  key={point.space?._id || point.space?.slug}
                  type="button"
                  onClick={() => onSelectSpace?.(point.space)}
                  className="absolute -translate-x-1/2 -translate-y-1/2 transition"
                  style={{
                    left: `${point.x}%`,
                    top: `${point.y}%`,
                  }}
                >
                  <span
                    className={[
                      "absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-300/25 transition",
                      isActive ? "scale-100 opacity-100" : "scale-50 opacity-0",
                    ].join(" ")}
                  />
                  <span
                    className={[
                      "relative z-10 grid h-11 min-w-[44px] place-items-center rounded-[18px] border px-3 text-sm font-semibold shadow-lg transition",
                      isActive
                        ? "border-orange-300 bg-orange-500 text-white"
                        : "border-white/80 bg-white text-slate-700 hover:-translate-y-0.5",
                    ].join(" ")}
                  >
                    {point.space?.name?.charAt(0)?.toUpperCase() || "W"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-5 rounded-[24px] border border-slate-200 bg-slate-50 p-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">
          Active location
        </p>
        <h4 className="mt-2 text-lg font-semibold text-slate-900">{activeLocation?.name}</h4>
        <p className="mt-1 text-sm text-slate-500">{getLocationLabel(activeLocation)}</p>

        <div className="mt-4 flex gap-3">
          <button
            type="button"
            onClick={() => onSelectSpace?.(activeLocation)}
            className="inline-flex h-11 flex-1 items-center justify-center rounded-2xl bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-orange-600"
          >
            Keep highlighted
          </button>

          <a
            href={buildMapLink(activeLocation)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            Open map
            <MoveUpRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </div>
  );
}
