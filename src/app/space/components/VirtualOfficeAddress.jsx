"use client";

import { useMemo } from "react";
import {
  MapPin,
  Building2,
  Globe2,
  Hash,
  Compass,
} from "lucide-react";

function prettifyLabel(value = "") {
  return String(value || "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function InfoCard({ icon: Icon, label, value }) {
  return (
    <div className="rounded-3xl border border-white/40 bg-white/40 p-4 shadow-sm">
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-2xl bg-white/70 shadow-sm">
          <Icon className="h-4 w-4 text-slate-600" />
        </div>

        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-400">
          {label}
        </p>
      </div>

      <p className="mt-3 break-words text-sm font-semibold leading-6 text-slate-900">
        {value || "-"}
      </p>
    </div>
  );
}

export default function VirtualOfficeAddress({ space }) {
  const address = space?.address || {};

  const street = address?.street || "-";

  const locality =
    address?.locality ||
    space?.locality ||
    address?.nearbyLandmarks?.[0] ||
    "-";

  const cityName = address?.city?.name || "-";

  const district =
    address?.district ||
    space?.district ||
    "-";

  const state = address?.state || "-";

  const pincode = address?.pincode || "-";

  const country = address?.country || "-";

  const latitude = useMemo(() => {
    const lat = address?.location?.coordinates?.[1];

    return typeof lat === "number"
      ? lat.toFixed(6)
      : "-";
  }, [address]);

  const longitude = useMemo(() => {
    const lng = address?.location?.coordinates?.[0];

    return typeof lng === "number"
      ? lng.toFixed(6)
      : "-";
  }, [address]);

  return (
    <section className="overflow-hidden rounded-[10px] border border-white/50 bg-white/30 p-5 shadow-md sm:p-6">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/70 shadow-md backdrop-blur-xl">
          <MapPin className="h-5 w-5 text-slate-700" />
        </div>

        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Address Details
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Registered virtual office jurisdiction address
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <InfoCard
          icon={Building2}
          label="Street Address"
          value={street}
        />

        <InfoCard
          icon={MapPin}
          label="Locality"
          value={prettifyLabel(locality)}
        />

        <InfoCard
          icon={Building2}
          label="City"
          value={cityName}
        />

        <InfoCard
          icon={Building2}
          label="District"
          value={prettifyLabel(district)}
        />

        <InfoCard
          icon={Compass}
          label="State / UT"
          value={state}
        />

        <InfoCard
          icon={Hash}
          label="Pincode"
          value={pincode}
        />

        <InfoCard
          icon={Globe2}
          label="Country"
          value={country}
        />

        <InfoCard
          icon={MapPin}
          label="Coordinates"
          value={`${latitude}, ${longitude}`}
        />
      </div>
    </section>
  );
}