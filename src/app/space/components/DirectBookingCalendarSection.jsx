'use client';

import { useCallback, useMemo } from 'react';
import AvailabilityCalendar from './AvailabilityCalender';
import { useWorkingDraftStore } from '../../../store/useWorkingDraftStore';

function getDayName(date) {
  return date.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
}

function getOperatingHoursForDate(space, date) {
  if (!space?.operatingHours || !date) {
    return { openingHour: 9, closingHour: 21 };
  }

  const dayName = getDayName(date);
  const dayConfig = space.operatingHours.find((item) => item.day === dayName);

  if (!dayConfig) {
    return { openingHour: 9, closingHour: 21 };
  }

  return {
    openingHour: Number(dayConfig.openTime?.split(':')?.[0] ?? 9),
    closingHour: Number(dayConfig.closeTime?.split(':')?.[0] ?? 21),
  };
}

function isDayClosed(space, date) {
  if (!space?.operatingHours || !date) return false;
  const dayName = getDayName(date);
  const dayConfig = space.operatingHours.find((item) => item.day === dayName);
  return Boolean(dayConfig && !dayConfig.isOpen);
}

export default function DirectBookingCalendarSection({ space, resource = null, bookingTargetOverride = null }) {
  const availabilitySelection = useWorkingDraftStore((state) => state.availabilitySelection);
  const setAvailabilitySelection = useWorkingDraftStore((state) => state.setAvailabilitySelection);

  const bookingTarget = useMemo(() => {
    if (!space?._id) return null;
    if (bookingTargetOverride?.id) return bookingTargetOverride;
    if (!resource?.id) return null;

    return {
      id: resource.id,
      resourceId: resource.id,
      mode: 'resource',
      name: resource?.name || resource?.title || resource?.label || 'Selected resource',
      spaceType: space?.spaceType || resource?.meta?.spaceType || null,
    };
  }, [
    bookingTargetOverride,
    resource?.id,
    resource?.label,
    resource?.meta?.spaceType,
    resource?.name,
    resource?.title,
    space?._id,
    space?.spaceType,
  ]);

  const handleOperatingHoursForDate = useCallback(
    (date) => getOperatingHoursForDate(space, date),
    [space]
  );

  const handleIsDayClosed = useCallback((date) => isDayClosed(space, date), [space]);

  const scopedInitialSelection = useMemo(() => {
    if (!availabilitySelection || !bookingTarget?.id) return null;
    const selectionTargetId =
      availabilitySelection?.bookingTarget?.resourceId || availabilitySelection?.bookingTarget?.id;

    return String(selectionTargetId || '') === String(bookingTarget.id || '')
      ? availabilitySelection
      : null;
  }, [availabilitySelection, bookingTarget?.id]);

  const calendarKey = useMemo(() => {
    return `${String(space?._id || '')}:${String(bookingTarget?.id || '')}`;
  }, [bookingTarget?.id, space?._id]);

  if (!space?._id || !bookingTarget) return null;

  return (
    <AvailabilityCalendar
      key={calendarKey}
      className="border-0 bg-transparent p-0 shadow-none"
      spaceId={space._id}
      bookingTarget={bookingTarget}
      initialSelection={scopedInitialSelection}
      getOperatingHoursForDate={handleOperatingHoursForDate}
      isDayClosed={handleIsDayClosed}
      onSelectionChange={setAvailabilitySelection}
    />
  );
}
