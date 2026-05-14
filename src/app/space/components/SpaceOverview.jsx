"use client";

import React, { useMemo } from "react";
import { useSpaceStore } from "../../../store/useSpaceStore";
import {
  formatCurrency,
  getCommercialPrice,
  getDisplaySpaceTypeLabel,
} from "../../../utils/workspaceExperience";

const formatNumber = (value) => {
  if (value === null || value === undefined || value === "") return "-";
  const num = Number(value);
  if (Number.isNaN(num)) return String(value);
  return new Intl.NumberFormat("en-IN").format(num);
};

const formatText = (value) => {
  if (value === null || value === undefined || value === "") return "-";
  return String(value)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (m) => m.toUpperCase());
};

const formatMonths = (value) => {
  if (value === null || value === undefined || value === "") return "-";
  const num = Number(value);
  if (Number.isNaN(num)) return String(value);
  return `${num} month${num === 1 ? "" : "s"}`;
};

const buildFloorConfigurationInfo = (value) => {
  if (!value) return undefined;

  if (value === "2B+G+10") {
    return "2 Basements + Ground + 10 Floors above ground = Total 13 floors";
  }

  return undefined;
};

const detectBuildingType = (space) => {
  const description = `${space?.longDescription || ""} ${space?.shortDescription || ""}`;
  const candidates = [
    space?.buildingType,
    space?.privateOfficeDetails?.buildingType,
    space?.buildingInfo?.type,
    space?.category,
    space?.subCategory,
    description,
  ].filter(Boolean);

  for (const value of candidates) {
    const text = String(value);
    if (/IT\/?ITeS/i.test(text)) return "IT/ITeS";
    if (/ITeS/i.test(text)) return "IT/ITeS";
    if (/IT\b/i.test(text)) return "IT";
  }

  return formatText(space?.spaceType || "-");
};

const getOwnerPartner = (space) => {
  if (space?.ownerPartner) return formatText(space.ownerPartner);
  if (space?.ownerType) return formatText(space.ownerType);
  if (space?.owner && typeof space.owner === "string") return "Single";
  return "-";
};

const getBuildingStatus = (space) => {
  const status = String(
    space?.privateOfficeDetails?.availabilityStatus || space?.status || ""
  ).toLowerCase();

  if (status === "available" || status === "published") return "Operational";
  if (status === "unavailable") return "Unavailable";
  if (status === "inactive") return "Inactive";

  return formatText(space?.privateOfficeDetails?.availabilityStatus || space?.status || "-");
};

const DetailField = ({ label, value, info }) => {
  return (
    <div className="min-w-0">
      <div className="flex items-center gap-1.5">
        <p className="text-[11px] font-normal leading-none text-slate-700 sm:text-[12px]">
          {label}
        </p>

        {info ? (
          <button
            type="button"
            title={info}
            aria-label={info}
            className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-slate-500/70 text-[10px] leading-none text-slate-700"
          >
            i
          </button>
        ) : null}
      </div>

      <p className="mt-1 text-[15px] font-semibold leading-tight text-slate-950 sm:text-[16px]">
        {value || "-"}
      </p>
    </div>
  );
};

const SectionTitle = ({ title }) => (
  <div className="mb-5">
    <h2 className="text-[18px] font-semibold tracking-tight text-slate-950 sm:text-[20px]">
      {title}
    </h2>
    <div className="mt-2 h-[4px] w-14 rounded-full bg-indigo-700" />
  </div>
);

const SpaceOverview = ({
  space: propSpace,
  spaceType: propSpaceType,
  variant: propVariant,
  description: propDescription,
}) => {
  const selectedSpace = useSpaceStore((s) => s.selectedSpace);

  const space = propSpace ?? selectedSpace ?? null;
  const variant = propVariant || propSpaceType || space?.spaceType || null;

  const isPrivateOffice = ["private_office", "managed_office"].includes(variant);
  const isLongTermCoworking = variant === "coworking_long_term";

  const overview = useMemo(() => {
    if (!space) return null;

    const privateDetails = space?.privateOfficeDetails || {};
    const centerDetails = space?.centerDetails || {};
    const building = space?.buildingInfo || {};

    if (isPrivateOffice) {
      const floorSize =
        privateDetails.floorSize || space?.totalArea || space?.area || null;

      const floorConfig = privateDetails.floorConfiguration || "-";

      return {
        centerTitle: "CENTER DETAILS",
        sectionTitle: "General Details",
        fields: [
          {
            label: "Floor size",
            value: floorSize ? `${formatNumber(floorSize)} sq. ft` : "-",
          },
          {
            label: "Floor configuration",
            value: formatText(floorConfig),
            info: buildFloorConfigurationInfo(floorConfig),
          },
          {
            label: "Building grade",
            value: formatText(privateDetails.buildingGrade),
          },
          {
            label: "Expected lock-in",
            value: formatMonths(privateDetails.lockInPeriodMonths),
          },
          {
            label: "Building type",
            value: detectBuildingType(space),
          },
          {
            label: "Furnishing level",
            value: formatText(privateDetails.furnishing),
          },
          {
            label: "Year built",
            value:
              building.yearBuilt !== undefined && building.yearBuilt !== null
                ? formatNumber(building.yearBuilt)
                : "-",
          },
          {
            label: "Owner partner",
            value: getOwnerPartner(space),
          },
          {
            label: "Building status",
            value: getBuildingStatus(space),
          },
        ],
      };
    }

    if (isLongTermCoworking) {
      const price = getCommercialPrice(space);
      const floorSize = centerDetails?.totalCenterArea || centerDetails?.typicalFloorplateArea;
      const seats = centerDetails?.totalSeats;
      const officeDetails = space?.privateOfficeDetails || {};

      return {
        centerTitle: "COMMERCIAL DETAILS",
        sectionTitle: "Long-term leasing details",
        fields: [
         
          {
            label: "Floor size",
            value: floorSize ? `${formatNumber(floorSize)} sq.ft.` : "-",
            info: "Per active space configuration",
          },
          {
            label: "Seats / floorplate",
            value: seats
              ? `${formatNumber(seats)} seats`
              : centerDetails?.typicalFloorplateArea
                ? `${formatNumber(centerDetails.typicalFloorplateArea)} sq.ft. plate`
                : "-",
            info: getDisplaySpaceTypeLabel(space),
          },
         
         
        ],
      };
    }

    return null;
  }, [space, isPrivateOffice, isLongTermCoworking]);

  if (!overview) return null;

  const spaceDescription =
    propDescription ??
    space?.longDescription ??
    space?.shortDescription ??
    "";

  return (
    <section className="rounded-[5px] border border-slate-200 bg-white p-5 sm:p-6">
      <SectionTitle title={overview.centerTitle} />

      <div className="mb-5">
        <h3 className="text-[17px] font-medium tracking-tight text-slate-950 sm:text-[18px]">
          {overview.sectionTitle}
        </h3>
      </div>


      <div className="grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
        {overview.fields.map((item) => (
          <DetailField
            key={item.label}
            label={item.label}
            value={item.value}
            info={item.info}
          />
        ))}
      </div>
    </section>
  );
};

export default SpaceOverview;