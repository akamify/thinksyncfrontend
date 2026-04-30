'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import Icon from '../../../components/ui/AppIcon';
import { useSpaceStore } from '../../../store/useSpaceStore';
import { X } from 'lucide-react';

const RESOURCE_FOCUS_EVENT = 'space:focus-resource';

const typeToCategoryLabel = {
  workspace: 'Workspace Features',
  technology: 'Technology',
  food: 'Food & Beverage',
  service: 'Additional Services',
  other: 'Additional Services',
};

const categoryOrder = [
  'Workspace Features',
  'Technology',
  'Food & Beverage',
  'Additional Services',
  'Other',
];

const keyToIconMap = {
  meeting_rooms: 'UserGroupIcon',
  meeting__conference_rooms: 'UserGroupIcon',
  meeting_room: 'UserGroupIcon',
  conference_rooms: 'UserGroupIcon',
  conference_room: 'UserGroupIcon',
  private_cabins: 'BuildingOfficeIcon',
  private_cabin: 'BuildingOfficeIcon',
  air_conditioners: 'CloudIcon',
  air_conditioning: 'CloudIcon',
  wifi: 'WifiIcon',
  'high-speed_wifi': 'WifiIcon',
  charging: 'BoltIcon',
  printing__scanning: 'PrinterIcon',
  video_conferencing: 'VideoCameraIcon',
  coffee__tea: 'CakeIcon',
  cafeteria: 'BuildingStorefrontIcon',
  pantry_area: 'SparklesIcon',
  parking_space: 'TruckIcon',
  reception_services: 'UserIcon',
  '2_wheeler_parking': 'TruckIcon',
  '4_wheeler_parking': 'TruckIcon',
  power_backup: 'BoltIcon',
  lift: 'BuildingOfficeIcon',
  air_conditioners: 'CloudIcon',
};

const privateOfficePriority = [
  '2_wheeler_parking',
  '4_wheeler_parking',
  'wifi',
  'pantry_area',
  'meeting__conference_rooms',
  'meeting_rooms',
  'air_conditioners',
  'power_backup',
  'lift',
  'charging',
];

function normalizeCategory(amenity) {
  const rawType = (amenity?.type || '').toString().toLowerCase().trim();
  const rawCategory = (amenity?.category || '').toString().toLowerCase().trim();

  if (rawType in typeToCategoryLabel) return typeToCategoryLabel[rawType];

  if (rawCategory.includes('workspace')) return 'Workspace Features';
  if (rawCategory.includes('technology')) return 'Technology';
  if (rawCategory.includes('food')) return 'Food & Beverage';
  if (rawCategory.includes('service')) return 'Additional Services';
  if (rawCategory) return amenity.category;

  return 'Other';
}

function getResourceFocusQuery(amenity) {
  const key = (amenity?.id || amenity?.raw?.key || '').toString().toLowerCase().trim();
  const label = (amenity?.name || '').toString().toLowerCase().trim();

  const map = {
    meeting_rooms: 'meeting room',
    meeting__conference_rooms: 'meeting room',
    meeting_room: 'meeting room',
    conference_rooms: 'conference room',
    conference_room: 'conference room',
    private_cabins: 'private cabin',
    private_cabin: 'private cabin',
    conference_area: 'conference room',
    open_desk: 'open desk',
    wifi: 'wifi',
    charging: 'charging',
    pantry_area: 'pantry',
    '2_wheeler_parking': 'parking',
    '4_wheeler_parking': 'parking',
    power_backup: 'power backup',
    lift: 'lift',
    air_conditioners: 'air conditioning',
  };

  if (map[key]) return map[key];
  if (map[label]) return map[label];

  if (label.includes('meeting')) return 'meeting room';
  if (label.includes('private cabin')) return 'private cabin';
  if (label.includes('conference')) return 'conference room';
  if (label.includes('wifi')) return 'wifi';
  if (label.includes('charging')) return 'charging';
  if (label.includes('pantry')) return 'pantry';
  if (label.includes('parking')) return 'parking';
  if (label.includes('power backup')) return 'power backup';
  if (label.includes('lift')) return 'lift';
  if (label.includes('air conditioner')) return 'air conditioning';

  return '';
}

function AmenityPill({ amenity, onClick, compact = false }) {
  const canFocusResource = Boolean(getResourceFocusQuery(amenity));
  const unavailable = amenity?.raw?.available === false;

  return (
    <button
      type="button"
      onClick={() => onClick(amenity)}
      disabled={!canFocusResource}
      title={
        canFocusResource
          ? 'Click to focus matching resource'
          : 'No matching resource to focus'
      }
      className={[
        'group flex w-full items-center gap-3 rounded-2xl border bg-[#fbfaf7] text-left transition',
        compact
          ? 'min-h-[56px] px-4 py-3 sm:min-h-[58px]'
          : 'min-h-[68px] px-4 py-3.5',
        unavailable
          ? 'border-slate-200 opacity-85'
          : 'border-orange-200 hover:border-orange-300 hover:bg-[#fffaf4]',
        canFocusResource ? 'cursor-default' : 'cursor-default',
      ].join(' ')}
    >
      <div
        className={[
          'flex h-7 w-7 shrink-0 items-center justify-center rounded-full border',
          unavailable
            ? 'border-slate-300 text-slate-500'
            : 'border-orange-500 text-orange-600',
        ].join(' ')}
      >
        <Icon
          name={amenity.icon || 'CheckCircleIcon'}
          size={15}
          className={unavailable ? 'text-slate-500' : 'text-orange-600'}
        />
      </div>

      <span
        className={[
          'min-w-0 flex-1 font-medium text-slate-950',
          compact ? 'text-[13px] leading-5' : 'text-[14px] leading-5',
          unavailable ? 'text-slate-800' : '',
        ].join(' ')}
      >
        {amenity.name}
      </span>
    </button>
  );
}

function CategoryBlock({ title, items, onClick, compact }) {
  return (
    <div>
      <h3
        className={[
          'mb-4 font-semibold text-slate-950',
          compact ? 'text-[18px] sm:text-[19px]' : 'text-lg',
        ].join(' ')}
      >
        {title}
      </h3>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((amenity) => (
          <AmenityPill
            key={amenity.id}
            amenity={amenity}
            onClick={onClick}
            compact={compact}
          />
        ))}
      </div>
    </div>
  );
}

function AmenityRow({ amenity, onClick }) {
  const unavailable = amenity?.raw?.available === false;
  const canFocusResource = Boolean(getResourceFocusQuery(amenity));

  return (
    <button
      type="button"
      onClick={() => onClick(amenity)}
      disabled={!canFocusResource}
      className={[
        'flex w-full items-center gap-3 rounded-xl border bg-white px-3 py-3 text-left transition',
        unavailable ? 'border-slate-200' : 'border-slate-200 hover:border-orange-300 hover:bg-orange-50/40',
        canFocusResource ? 'cursor-pointer' : 'cursor-default',
      ].join(' ')}
    >
      <div
        className={[
          'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border',
          unavailable
            ? 'border-slate-300 text-slate-500'
            : 'border-orange-500 text-orange-600',
        ].join(' ')}
      >
        <Icon
          name={amenity.icon || 'CheckCircleIcon'}
          size={15}
          className={unavailable ? 'text-slate-500' : 'text-orange-600'}
        />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-[14px] font-medium text-slate-950">{amenity.name}</p>
        {amenity?.category ? (
          <p className="mt-0.5 text-[11px] text-slate-500">{amenity.category}</p>
        ) : null}
      </div>
    </button>
  );
}

function AmenitiesPopup({ open, onClose, amenities, onAmenityClick }) {
  useEffect(() => {
    if (!open) return;

    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open || typeof document === 'undefined') return null;

  const grouped = amenities.reduce((acc, item) => {
    const category = item.category || 'Other';
    if (!acc[category]) acc[category] = [];
    acc[category].push(item);
    return acc;
  }, {});

  const orderedCategories = Object.keys(grouped).sort((a, b) => {
    const ai = categoryOrder.indexOf(a);
    const bi = categoryOrder.indexOf(b);
    const safeA = ai === -1 ? categoryOrder.length : ai;
    const safeB = bi === -1 ? categoryOrder.length : bi;
    if (safeA !== safeB) return safeA - safeB;
    return a.localeCompare(b);
  });

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6">
      <div
        className="absolute inset-0 bg-slate-950/45 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative z-[10000] max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_30px_80px_rgba(15,23,42,0.25)]">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-orange-600">
              Amenities
            </p>
            <h3 className="mt-1 text-xl font-semibold text-slate-950">
              View all amenities
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-slate-200 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
            aria-label="Close amenities popup"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[calc(90vh-92px)] overflow-y-auto px-5 py-5 sm:px-6">
          <div className="space-y-6">
            {orderedCategories.map((category) => (
              <div key={category}>
                <h4 className="mb-3 text-[16px] font-semibold text-slate-950">
                  {category}
                </h4>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {grouped[category].map((amenity) => (
                    <AmenityRow
                      key={amenity.id}
                      amenity={amenity}
                      onClick={onAmenityClick}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

function PrivateOfficeCompactAmenities({
  amenities,
  onAmenityClick,
  onOpenPopup,
}) {
  const available = amenities.filter((a) => a?.raw?.available !== false);

  const priorityPicked = [];
  const seen = new Set();

  privateOfficePriority.forEach((priorityKey) => {
    const found = available.find(
      (item) =>
        !seen.has(item.id) &&
        (item.id === priorityKey ||
          item.raw?.key === priorityKey ||
          item.name?.toLowerCase().includes(priorityKey.replace(/_/g, ' ')))
    );
    if (found) {
      priorityPicked.push(found);
      seen.add(found.id);
    }
  });

  available.forEach((item) => {
    if (!seen.has(item.id)) {
      priorityPicked.push(item);
      seen.add(item.id);
    }
  });

  const topItems = priorityPicked.slice(0, 6);

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-[22px] font-semibold tracking-tight text-slate-950">
          Common amenities
        </h2>

        <div className="mt-3 rounded-[6px] bg-slate-100 px-4 py-3 text-[13px] leading-5 text-slate-700">
          Amenities like parking, phone booths are limited and subject to availability at the workspace
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {topItems.map((amenity) => (
          <AmenityPill
            key={amenity.id}
            amenity={amenity}
            onClick={onAmenityClick}
            compact
          />
        ))}
      </div>

      {amenities.length > 0 ? (
        <button
          type="button"
          onClick={onOpenPopup}
          className="inline-flex items-center gap-2 text-[16px] font-medium text-indigo-700 transition hover:text-indigo-800"
        >
          View all amenities
          <span className="text-[20px] leading-none">→</span>
        </button>
      ) : null}
    </section>
  );
}

export default function AmenitiesSection({
  space,
  spaceType: propSpaceType,
  role,
  amenities: incomingAmenities,
}) {
  const selectedSpace = useSpaceStore((s) => s.selectedSpace);

  const spaceData = space || selectedSpace || null;
  const spaceType = propSpaceType || spaceData?.spaceType || null;

  const [showPopup, setShowPopup] = useState(false);

  const amenities = useMemo(() => {
    if (Array.isArray(incomingAmenities) && incomingAmenities.length) return incomingAmenities;
    if (spaceData && Array.isArray(spaceData.amenities) && spaceData.amenities.length) {
      return spaceData.amenities;
    }
    return [];
  }, [incomingAmenities, spaceData]);

  const normalized = useMemo(() => {
    return amenities
      .map((a, idx) => {
        const key = a.key || a.id || `amen-${idx}`;
        const name = a.label || a.name || a.title || key;
        const category = normalizeCategory(a);
        const icon = keyToIconMap[key] || (a.icon ? a.icon : 'CheckCircleIcon');

        return {
          id: key,
          name,
          icon,
          category,
          raw: a,
        };
      })
      .filter((x) => x && x.name);
  }, [amenities]);

  const isPrivateOfficeVisitor = spaceType === 'private_office' && role !== 'employee';

  const grouped = useMemo(() => {
    const map = new Map();

    normalized.forEach((amenity) => {
      if (!map.has(amenity.category)) map.set(amenity.category, []);
      map.get(amenity.category).push(amenity);
    });

    return Array.from(map.entries())
      .sort((a, b) => {
        const aIndex = categoryOrder.indexOf(a[0]);
        const bIndex = categoryOrder.indexOf(b[0]);
        const safeA = aIndex === -1 ? categoryOrder.length : aIndex;
        const safeB = bIndex === -1 ? categoryOrder.length : bIndex;

        if (safeA !== safeB) return safeA - safeB;
        return a[0].localeCompare(b[0]);
      })
      .map(([category, items]) => ({
        category,
        items,
      }));
  }, [normalized]);

  const handleAmenityClick = useCallback((amenity) => {
    const query = getResourceFocusQuery(amenity);
    if (!query || typeof window === 'undefined') return;

    window.dispatchEvent(
      new CustomEvent(RESOURCE_FOCUS_EVENT, {
        detail: {
          query,
          amenityKey: amenity?.id || amenity?.raw?.key || '',
          amenityName: amenity?.name || '',
        },
      })
    );
  }, []);

  if (!normalized.length) return null;

  if (isPrivateOfficeVisitor) {
    return (
      <>
        <PrivateOfficeCompactAmenities
          amenities={normalized}
          onAmenityClick={handleAmenityClick}
          onOpenPopup={() => setShowPopup(true)}
        />

        <AmenitiesPopup
          open={showPopup}
          onClose={() => setShowPopup(false)}
          amenities={normalized}
          onAmenityClick={handleAmenityClick}
        />
      </>
    );
  }

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-slate-950">
          Amenities &amp; Features [Include]
        </h2>
      </div>

      <div className="space-y-6">
        {grouped.map((group) => (
          <CategoryBlock
            key={group.category}
            title={group.category}
            items={group.items}
            onClick={handleAmenityClick}
            compact={false}
          />
        ))}
      </div>
    </section>
  );
}