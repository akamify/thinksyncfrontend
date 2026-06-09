'use client';

import React, { useCallback, useMemo, useRef } from 'react';
import {
  CalendarDays,
  Clock3,
  CircleDot,
  Lock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

import SlotCell from './calender/SlotCell';
import DayChip from './calender/DayChip';
import CalendarCell from './calender/CalendarCell';
import { useAvailability } from '../../../hooks/useAvailability';
import {
  VIEW_TYPES,
  WEEKDAYS,
  cx,
  formatLongDate,
  formatMonthYear,
  formatDayShort,
  toInputDateValue,
  toDateKey,
} from '../../../utils/calendar';

const EMPTY_DAY_META = {
  status: 'available',
  remaining: 0,
};

const isContinuousDates = (dates = []) => {
  if (dates.length <= 1) return true;

  for (let i = 1; i < dates.length; i += 1) {
    const prev = new Date(dates[i - 1]);
    const curr = new Date(dates[i]);
    prev.setDate(prev.getDate() + 1);

    if (
      prev.getFullYear() !== curr.getFullYear() ||
      prev.getMonth() !== curr.getMonth() ||
      prev.getDate() !== curr.getDate()
    ) {
      return false;
    }
  }

  return true;
};

export default function AvailabilityCalendar({
  spaceId,
  bookingTarget = null,
  initialSelection = null,
  openingHour = 9,
  closingHour = 21,
  getOperatingHoursForDate,
  isDayClosed,
  onSelectionChange,
  className = '',
}) {
  const fromInputRef = useRef(null);
  const toInputRef = useRef(null);

  const {
    loading,
    error,
    activeTab,
    setActiveTab,
    isPlanPurchaseMode,
    planPurchaseType,
    planSelectionLocked,
    planInputMinDate,
    planInputMaxDate,
    currentMonth,
    selectedDate,
    monthCells,
    weekDates,
    hourlyAvailability,
    dayStatusMap,
    selectedDayStatus,
    selectedHourlyBlocks,
    selectedSlotIndexes,
    selectedTimeRangeLabel,
    selectedDateRangeLabel,
    selectedRangeDates,
    maxBookableDate,
    canPrev,
    canNext,
    rangeStart,
    rangeEnd,
    handleToday,
    handlePrev,
    handleNext,
    handleTimeDayClick,
    handleHourClick,
    handleRangeDayClick,
    handleRangeStartInput,
    handleRangeEndInput,
  } = useAvailability({
    spaceId,
    bookingTarget,
    initialSelection,
    openingHour,
    closingHour,
    getOperatingHoursForDate,
    onSelectionChange,
    isDayClosed,
  });

  const rangeLabel = useMemo(() => {
    if (!weekDates?.length) return '';
    return `${formatLongDate(weekDates[0])} - ${formatLongDate(weekDates[6])}`;
  }, [weekDates]);

  const monthLabel = useMemo(() => formatMonthYear(currentMonth), [currentMonth]);
  const visibleViewTypes = useMemo(
    () => (isPlanPurchaseMode ? ['Date Range'] : VIEW_TYPES),
    [isPlanPurchaseMode]
  );
  const datePickerMin = planInputMinDate || new Date();
  const datePickerMax = planInputMaxDate || maxBookableDate;
  const isSingleDatePlan = isPlanPurchaseMode && ['daily', 'hourly'].includes(planPurchaseType);
  const toPickerLocked = isPlanPurchaseMode || planSelectionLocked;

  const selectedDateKey = useMemo(() => toDateKey(selectedDate), [selectedDate]);

  const selectedDateLabel = useMemo(() => formatLongDate(selectedDate), [selectedDate]);
  const selectedDayShortLabel = useMemo(() => formatDayShort(selectedDate), [selectedDate]);

  const selectedDateKeySet = useMemo(() => {
    return new Set((selectedRangeDates || []).map((date) => toDateKey(date)));
  }, [selectedRangeDates]);

  const isContinuousRange = useMemo(
    () => isContinuousDates(selectedRangeDates),
    [selectedRangeDates]
  );

  const scopeLabel =
    bookingTarget?.mode === 'resource'
      ? 'Resource availability'
      : bookingTarget?.mode === 'plan'
        ? 'Plan validity selection'
        : 'Space availability';

  const isSelectedDayClosed = useMemo(
    () => Boolean(isDayClosed?.(selectedDate)),
    [isDayClosed, selectedDate]
  );

  const openFromPicker = useCallback(() => {
    if (planSelectionLocked) return;
    const el = fromInputRef.current;
    if (!el) return;
    if (typeof el.showPicker === 'function') el.showPicker();
    else el.click();
  }, [planSelectionLocked]);

  const openToPicker = useCallback(() => {
    if (isPlanPurchaseMode) return;
    const el = toInputRef.current;
    if (!el) return;
    if (typeof el.showPicker === 'function') el.showPicker();
    else el.click();
  }, [isPlanPurchaseMode]);

  const weekDayConfigs = useMemo(() => {
    return weekDates.map((date) => {
      const key = toDateKey(date);
      const dayMeta = dayStatusMap.get(key) || EMPTY_DAY_META;

      const isFull = dayMeta.status === 'full';
      const isPast = dayMeta.status === 'past';
      const isClosed = dayMeta.status === 'closed';
      const isLocked = dayMeta.status === 'locked';
      const disabled = isClosed || isLocked || isFull || isPast;

      return {
        key,
        date,
        dayMeta,
        disabled,
        isClosed,
        isLocked,
        isFull,
        isPast,
        isActive: key === selectedDateKey,
        countText: isClosed
          ? 'Closed'
          : isLocked
            ? 'Window'
            : isPast
              ? 'Past'
              : dayMeta.status === 'full'
                ? 'Full'
                : `${dayMeta.remaining} open`,
        title: isClosed
          ? 'Closed for this day'
          : isLocked
            ? 'Outside the 2-month booking window'
            : '',
      };
    });
  }, [dayStatusMap, selectedDateKey, weekDates]);

  const weekDayClickHandlers = useMemo(() => {
    const map = new Map();

    weekDayConfigs.forEach((item) => {
      map.set(item.key, () => {
        if (item.disabled) return;
        handleTimeDayClick(item.date);
      });
    });

    return map;
  }, [handleTimeDayClick, weekDayConfigs]);

  const slotClickHandlers = useMemo(() => {
    return hourlyAvailability.map((slot, idx) => {
      return () => {
        if (isSelectedDayClosed) return;
        handleHourClick(idx);
      };
    });
  }, [handleHourClick, hourlyAvailability, isSelectedDayClosed]);

  const monthCellConfigs = useMemo(() => {
    return monthCells.map((day) => {
      const key = toDateKey(day);
      const meta = dayStatusMap.get(key) || {
        status: 'available',
        bookedQuantity: 0,
        remaining: 0,
      };

      return {
        key,
        day,
        meta,
      };
    });
  }, [dayStatusMap, monthCells]);

  const monthCellClickHandlers = useMemo(() => {
    const map = new Map();

    monthCellConfigs.forEach((item) => {
      map.set(item.key, () => handleRangeDayClick(item.day));
    });

    return map;
  }, [handleRangeDayClick, monthCellConfigs]);

  return (
    <section
      className={cx(
        'rounded-[28px] border border-orange-100 bg-[#fcfaf7] p-3 shadow-sm sm:p-4 lg:p-5',
        className
      )}
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-2 text-orange-500">
            <CalendarDays className="h-5 w-5" />
            <span className="text-xs font-semibold uppercase tracking-[0.22em] sm:text-sm">
              Availability Calendar
            </span>
          </div>

          <div className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            {activeTab === 'Date Range' ? monthLabel : rangeLabel}
          </div>

          <div className="mt-1 text-sm text-slate-500">
            {bookingTarget?.mode === 'plan'
              ? `${scopeLabel} for membership checkout`
              : `${scopeLabel} - real-time occupancy`}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={handlePrev}
            disabled={!canPrev}
            className="grid h-11 w-11 place-items-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white"
            aria-label="Previous"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={handleToday}
            className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Today
          </button>

          <button
            type="button"
            onClick={handleNext}
            disabled={!canNext}
            className="grid h-11 w-11 place-items-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white"
            aria-label="Next"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700">
            <Clock3 className="h-4 w-4 text-orange-500" />
            <span>{selectedDateLabel}</span>
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {visibleViewTypes.map((type) => {
          const active = activeTab === type;

          return (
            <button
              key={type}
              type="button"
              onClick={() => setActiveTab(type)}
              disabled={isPlanPurchaseMode && type !== 'Date Range'}
              className={cx(
                'rounded-full px-5 py-2.5 text-sm font-medium transition',
                active
                  ? 'border border-orange-400 bg-white text-orange-600 shadow-sm'
                  : 'border border-orange-100 bg-white text-slate-700 hover:border-orange-200',
                isPlanPurchaseMode && type !== 'Date Range' && 'cursor-not-allowed opacity-50'
              )}
            >
              {type}
            </button>
          );
        })}
      </div>

      {activeTab === 'Time Slots' ? (
        <div className="mt-5 space-y-4 rounded-[24px] border border-zinc-200 bg-black p-3 text-white sm:p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-xs uppercase tracking-[0.22em] text-zinc-500">Weekly view</div>
              <div className="mt-1 text-lg font-semibold text-white">{rangeLabel}</div>
            </div>

            <div
              className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-3 py-2 text-xs text-zinc-300"
              title={selectedDayStatus?.status === 'closed' ? 'Closed for this day' : ''}
            >
              <CalendarDays className="h-4 w-4 text-teal-400" />
              {selectedDateLabel}
            </div>
          </div>

          <div className="overflow-x-auto pb-1">
            <div>
              <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
                {weekDayConfigs.map((item) => {
                  const onClick = weekDayClickHandlers.get(item.key);

                  return (
                    <div key={item.key} title={item.title}>
                      <DayChip
                        date={item.date}
                        active={item.isActive}
                        onClick={onClick}
                        disabled={item.disabled}
                        countText={item.countText}
                      />
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-[88px_minmax(0,1fr)] gap-3">
                <div className="space-y-3 pt-1 text-right text-xs text-zinc-500">
                  {hourlyAvailability.map((slot) => (
                    <div
                      key={slot.id}
                      className="flex h-[76px] items-start justify-end pr-1"
                      title={selectedDayStatus?.status === 'closed' ? 'Closed for this day' : ''}
                    >
                      <span
                        className={cx('rounded-full px-2 py-1', slot.isPast && 'text-zinc-700')}
                      >
                        {slot.label.split(' - ')[0]}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="relative rounded-[24px] border border-white/10 bg-zinc-950 p-3">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <div className="text-sm font-semibold text-white">
                      {selectedDayShortLabel}, {selectedDateLabel}
                    </div>
                    <div className="text-xs text-zinc-400">
                      {selectedDayStatus?.status === 'closed'
                        ? 'Closed for this day'
                        : 'Select or unselect slots to build your booking'}
                    </div>
                  </div>

                  <div className="space-y-3">
                    {hourlyAvailability.map((slot, idx) => {
                      const selected = selectedSlotIndexes.includes(idx);
                      const onClick = slotClickHandlers[idx];

                      return (
                        <div
                          key={slot.id}
                          className="relative"
                          title={isSelectedDayClosed ? 'Closed for this day' : ''}
                        >
                          <div className="absolute inset-x-0 top-1/2 h-px bg-white/8" />
                          <SlotCell
                            slot={slot}
                            available={!isSelectedDayClosed && slot.available && !slot.isPast}
                            selected={selected}
                            onClick={onClick}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {activeTab === 'Date Range' ? (
        <div className="mt-5 rounded-[24px] border border-slate-200 bg-white p-3 sm:p-4">
          <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3">
            <div className="flex items-center gap-2">
              <span className="text-[11px] uppercase tracking-[0.2em] text-slate-500">From</span>
              <button
                type="button"
                onClick={openFromPicker}
                disabled={planSelectionLocked}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-orange-500 transition hover:bg-slate-50"
                aria-label="Open from date picker"
              >
                <CalendarDays className="h-4 w-4" />
              </button>
              <span className="text-sm font-medium text-slate-700">
                {rangeStart ? formatLongDate(rangeStart) : 'Select date'}
              </span>
            </div>

            <div className="h-5 w-px bg-slate-200" />

            <div className="flex items-center gap-2">
              <span className="text-[11px] uppercase tracking-[0.2em] text-slate-500">To</span>
              <button
                type="button"
                onClick={openToPicker}
                disabled={toPickerLocked}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-orange-500 transition hover:bg-slate-50"
                aria-label="Open to date picker"
              >
                <CalendarDays className="h-4 w-4" />
              </button>
              <span className="text-sm font-medium text-slate-700">
                {isSingleDatePlan && rangeStart
                  ? formatLongDate(rangeStart)
                  : rangeEnd
                    ? formatLongDate(rangeEnd)
                    : 'Select date'}
              </span>
            </div>

            <input
              ref={fromInputRef}
              type="date"
              value={toInputDateValue(rangeStart)}
              min={toInputDateValue(datePickerMin)}
              max={toInputDateValue(datePickerMax)}
              onChange={(e) => handleRangeStartInput(e.target.value)}
              disabled={planSelectionLocked}
              className="sr-only"
              tabIndex={-1}
              aria-hidden="true"
            />
            <input
              ref={toInputRef}
              type="date"
              value={toInputDateValue(rangeEnd)}
              min={toInputDateValue(rangeStart || datePickerMin)}
              max={toInputDateValue(datePickerMax)}
              onChange={(e) => handleRangeEndInput(e.target.value)}
              disabled={toPickerLocked}
              className="sr-only"
              tabIndex={-1}
              aria-hidden="true"
            />
          </div>

          <div className="mt-4 grid grid-cols-7 gap-2 text-center text-xs font-medium text-slate-500 sm:gap-2.5">
            {WEEKDAYS.map((day) => (
              <div key={day} className="py-2">
                {day}
              </div>
            ))}
          </div>

          <div className="mt-2 grid grid-cols-7 gap-2 sm:gap-2.5">
            {monthCellConfigs.map((item) => {
              const onClick = monthCellClickHandlers.get(item.key);

              return (
                <CalendarCell
                  key={item.key}
                  day={item.day}
                  currentMonth={currentMonth}
                  selectedDateKeys={selectedDateKeySet}
                  continuousSelection={isContinuousRange}
                  rangeStart={rangeStart}
                  rangeEnd={rangeEnd}
                  meta={item.meta}
                  onClick={onClick}
                  readOnly={planSelectionLocked}
                />
              );
            })}
          </div>

          <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="text-sm font-semibold text-slate-900">Selected dates</div>
                <div className="mt-1 text-sm text-slate-600">{selectedDateRangeLabel}</div>
              </div>
              <div className="text-sm text-slate-600">
                {selectedRangeDates.length > 0
                  ? `${selectedRangeDates.length} day${
                      selectedRangeDates.length === 1 ? '' : 's'
                    } selected`
                  : 'Tap dates to add or remove them'}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      <div className="mt-5 rounded-2xl border border-orange-100 bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-sm font-semibold text-slate-900">Selected</div>
            <div className="mt-1 text-sm text-slate-600">
              {activeTab === 'Time Slots'
                ? `${selectedDateLabel} - ${
                    selectedHourlyBlocks.length > 0 ? selectedTimeRangeLabel : 'No time selected'
                  }`
                : selectedDateRangeLabel}
            </div>
          </div>

          <div className="text-sm text-slate-600">
            {selectedDayStatus?.status === 'past'
              ? 'Past date'
              : activeTab === 'Time Slots'
                ? selectedHourlyBlocks.length > 0
                  ? `${selectedHourlyBlocks.length} hour${
                      selectedHourlyBlocks.length > 1 ? 's' : ''
                    } selected`
                  : selectedDayStatus?.status === 'full'
                    ? 'Fully booked'
                    : selectedDayStatus?.status === 'partial'
                      ? `${selectedDayStatus?.remaining} open`
                      : 'All slots open'
                : rangeStart && rangeEnd
                  ? selectedDateRangeLabel
                  : selectedRangeDates.length > 0
                    ? `${selectedRangeDates.length} date${
                        selectedRangeDates.length === 1 ? '' : 's'
                      } selected`
                    : 'Date range selection'}
          </div>
        </div>

        {loading ? <div className="mt-4 text-sm text-slate-500">Loading bookings...</div> : null}
        {error ? <div className="mt-4 text-sm text-red-600">{error}</div> : null}

        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-500">
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2">
            <CircleDot className="h-4 w-4 text-emerald-500" /> Available
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2">
            <Lock className="h-4 w-4 text-red-500" /> Booked
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2">
            <CheckCircle2 className="h-4 w-4 text-orange-500" /> Multi-select hours
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2">
            <CalendarDays className="h-4 w-4 text-teal-500" /> Date range booking
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2">
            <Clock3 className="h-4 w-4 text-orange-500" /> Up to 2 months ahead
          </span>
        </div>
      </div>
    </section>
  );
}
