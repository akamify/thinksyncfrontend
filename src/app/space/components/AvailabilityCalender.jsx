'use client';

import React, { useCallback, useMemo, useRef } from 'react';
import { CalendarDays, Clock3, ChevronLeft, ChevronRight } from 'lucide-react';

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
    selectedSlotIndexes,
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
  const selectedHeaderLabel = useMemo(() => {
    if (activeTab === 'Date Range') {
      return selectedRangeDates.length > 0 ? selectedDateRangeLabel : monthLabel;
    }

    return rangeLabel;
  }, [activeTab, monthLabel, rangeLabel, selectedDateRangeLabel, selectedRangeDates.length]);

  const selectedDateKeySet = useMemo(() => {
    return new Set((selectedRangeDates || []).map((date) => toDateKey(date)));
  }, [selectedRangeDates]);

  const isContinuousRange = useMemo(
    () => isContinuousDates(selectedRangeDates),
    [selectedRangeDates]
  );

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
        title: isClosed
          ? 'Closed for this day'
          : isLocked
            ? 'Outside the 1-month booking window'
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
        'rounded-[24px] border border-slate-200 bg-white p-4 shadow-sm sm:p-5',
        className
      )}
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-2 text-slate-900">
            <CalendarDays className="h-5 w-5" />
            <span className="text-xs font-semibold uppercase tracking-[0.22em] sm:text-sm">
              Availability Calendar
            </span>
          </div>

          <div className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            {selectedHeaderLabel}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={handlePrev}
            disabled={!canPrev}
            className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white"
            aria-label="Previous"
          >
            <ChevronLeft className="h-4.5 w-4.5" />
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
            className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white"
            aria-label="Next"
          >
            <ChevronRight className="h-4.5 w-4.5" />
          </button>

          <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700">
            <Clock3 className="h-4 w-4 text-slate-500" />
            <span>{activeTab === 'Date Range' ? selectedHeaderLabel : selectedDateLabel}</span>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {visibleViewTypes.map((type) => {
          const active = activeTab === type;

          return (
            <button
              key={type}
              type="button"
              onClick={() => setActiveTab(type)}
              disabled={isPlanPurchaseMode && type !== 'Date Range'}
              className={cx(
                'rounded-full px-4 py-2 text-sm font-medium transition',
                active
                  ? 'border border-slate-900 bg-slate-900 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300',
                isPlanPurchaseMode && type !== 'Date Range' && 'cursor-not-allowed opacity-50'
              )}
            >
              {type}
            </button>
          );
        })}
      </div>

      {activeTab === 'Time Slots' ? (
        <div className="mt-4 space-y-3">
          <div className="grid grid-cols-7 gap-2">
            {weekDayConfigs.map((item) => {
              const onClick = weekDayClickHandlers.get(item.key);

              return (
                <div key={item.key} title={item.title}>
                  <DayChip
                    date={item.date}
                    active={item.isActive}
                    onClick={onClick}
                    disabled={item.disabled}
                  />
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-3 gap-2 lg:grid-cols-4 2xl:grid-cols-5">
            {hourlyAvailability.map((slot, idx) => {
              const selected = selectedSlotIndexes.includes(idx);
              const onClick = slotClickHandlers[idx];

              return (
                <SlotCell
                  key={slot.id}
                  slot={slot}
                  compact
                  available={!isSelectedDayClosed && slot.available && !slot.isPast}
                  selected={selected}
                  onClick={onClick}
                />
              );
            })}
          </div>
        </div>
      ) : null}

      {activeTab === 'Date Range' ? (
        <div className="mt-4 rounded-[20px] border border-slate-200 bg-slate-50/60 p-3 sm:p-4">
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white px-3 py-3">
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

          <div className="mt-4 grid grid-cols-7 gap-1.5 text-center text-[11px] font-medium text-slate-500 sm:gap-2">
            {WEEKDAYS.map((day) => (
              <div key={day} className="py-1">
                {day}
              </div>
            ))}
          </div>

          <div className="mt-2 grid grid-cols-7 gap-1.5 sm:gap-2">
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
        </div>
      ) : null}

      {loading ? <div className="mt-4 text-sm text-slate-500">Loading bookings...</div> : null}
      {error ? <div className="mt-4 text-sm text-red-600">{error}</div> : null}
    </section>
  );
}
