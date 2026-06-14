'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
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

const RANGE_PICKER_BLOCKED_STATUSES = new Set(['closed', 'locked', 'past', 'full', 'partial']);

function getRangePickerTitle(meta, disabledByDateBoundary = false) {
  if (disabledByDateBoundary) return 'Outside the allowed booking window';
  if (meta?.status === 'partial') {
    return 'This is a partially available day. Please use Time Slot booking for this date.';
  }
  if (meta?.status === 'locked') return 'Outside the allowed booking window';
  if (meta?.status === 'closed') return 'Closed for this day';
  if (meta?.status === 'past') return 'Past date';
  if (meta?.status === 'full') return 'Fully booked';
  return '';
}

function getMonthKey(date) {
  if (!date) return '';
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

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
  const {
    loading,
    error,
    activeTab,
    setActiveTab,
    isPlanPurchaseMode,
    planSelectionLocked,
    planInputMinDate,
    planInputMaxDate,
    currentMonth,
    selectedDate,
    datePickerMonths,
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
    rangeSelectionMonthKey,
    dateRangeWindowStart,
    dateRangeWindowEnd,
    handleToday,
    handlePrev,
    handleNext,
    handleTimeDayClick,
    handleHourClick,
    handleRangeDayClick,
    handleRangeStartInput,
    handleRangeEndInput,
    handleBookForMonth,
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
    return `${formatLongDate(weekDates[0])} - ${formatLongDate(
      weekDates[weekDates.length - 1]
    )}`;
  }, [weekDates]);

  const monthLabel = useMemo(() => formatMonthYear(currentMonth), [currentMonth]);
  const visibleViewTypes = useMemo(
    () => (isPlanPurchaseMode ? ['Date Range'] : VIEW_TYPES),
    [isPlanPurchaseMode]
  );
  const datePickerMin = isPlanPurchaseMode
    ? planInputMinDate || new Date()
    : dateRangeWindowStart || new Date();
  const datePickerMax = isPlanPurchaseMode
    ? planInputMaxDate || maxBookableDate
    : dateRangeWindowEnd || maxBookableDate;
  const toPickerLocked = isPlanPurchaseMode || planSelectionLocked;
  const [openRangePicker, setOpenRangePicker] = useState(null);
  const rangePickerRef = useRef(null);

  useEffect(() => {
    if (!openRangePicker) return undefined;

    const handlePointerDown = (event) => {
      if (rangePickerRef.current?.contains(event.target)) return;
      setOpenRangePicker(null);
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setOpenRangePicker(null);
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openRangePicker]);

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

  const pickerMonthBadges = useMemo(() => {
    const map = new Map();
    datePickerMonths.forEach((month, index) => {
      map.set(getMonthKey(month.month), index === 0 ? 'Current Month' : 'Next Month');
    });
    return map;
  }, [datePickerMonths]);

  const activeMonthBadge =
    pickerMonthBadges.get(getMonthKey(currentMonth)) ||
    (rangeSelectionMonthKey ? 'Selected Month' : '');

  const pickerRangeStartTime = rangeStart?.getTime?.() || null;
  const pickerRangeEndTime = rangeEnd?.getTime?.() || null;
  const pickerMinTime = datePickerMin?.getTime?.() || 0;
  const pickerMaxTime = datePickerMax?.getTime?.() || Number.MAX_SAFE_INTEGER;
  const toPickerMinTime = (rangeStart || datePickerMin)?.getTime?.() || pickerMinTime;

  const selectRangePickerDate = (field, day) => {
    const value = toInputDateValue(day);
    if (field === 'from') handleRangeStartInput(value);
    else handleRangeEndInput(value);
    setOpenRangePicker(null);
  };

  const getPickerButtonLabel = (field) => {
    if (field === 'from') return rangeStart ? formatLongDate(rangeStart) : 'Select start date';
    return rangeEnd ? formatLongDate(rangeEnd) : 'Select end date';
  };

  const isContinuousRange = useMemo(
    () => isContinuousDates(selectedRangeDates),
    [selectedRangeDates]
  );

  const isSelectedDayClosed = useMemo(
    () => Boolean(isDayClosed?.(selectedDate)),
    [isDayClosed, selectedDate]
  );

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
            ? 'Outside the hourly booking window'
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
      const monthContextLocked =
        activeTab === 'Date Range' &&
        Boolean(rangeSelectionMonthKey) &&
        getMonthKey(day) !== rangeSelectionMonthKey;

      return {
        key,
        day,
        meta: monthContextLocked ? { ...meta, status: 'locked' } : meta,
        title:
          monthContextLocked
            ? 'Finish or clear the selected month before choosing another month.'
            : activeTab === 'Date Range' && meta.status === 'partial'
            ? 'This is a partially available day. Please use Time Slot booking for this date.'
            : meta.status === 'locked'
              ? 'Outside the allowed booking window'
              : meta.status === 'closed'
                ? 'Closed for this day'
                : '',
      };
    });
  }, [activeTab, dayStatusMap, monthCells, rangeSelectionMonthKey]);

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
          <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {activeMonthBadge ? (
                <span className="rounded-full border border-orange-100 bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-700">
                  {activeMonthBadge}
                </span>
              ) : null}
              <span className="text-xs font-medium text-slate-500">
                {rangeSelectionMonthKey
                  ? 'This booking is locked to one calendar month.'
                  : 'Choose dates from the current month or the next month.'}
              </span>
            </div>

            {!isPlanPurchaseMode ? (
              <button
                type="button"
                onClick={handleBookForMonth}
                className="inline-flex h-10 items-center justify-center rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-800 transition hover:border-orange-200 hover:bg-orange-50 hover:text-orange-700"
              >
                Book for a Month
              </button>
            ) : null}
          </div>

          <div
            ref={rangePickerRef}
            className="relative flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white px-3 py-3"
          >
            <div className="min-w-[220px] flex-1">
              <label className="block text-[11px] uppercase tracking-[0.2em] text-slate-500">
                From
              </label>
              <button
                type="button"
                onClick={() =>
                  !planSelectionLocked &&
                  setOpenRangePicker((current) => (current === 'from' ? null : 'from'))
                }
                disabled={planSelectionLocked}
                className={cx(
                  'mt-2 flex w-full items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-left text-sm font-semibold text-slate-800 transition hover:border-orange-200 hover:bg-orange-50/50',
                  planSelectionLocked && 'cursor-not-allowed opacity-60 hover:border-slate-200'
                )}
                aria-expanded={openRangePicker === 'from'}
              >
                <CalendarDays className="h-4 w-4 text-orange-500" />
                <span>{getPickerButtonLabel('from')}</span>
              </button>
            </div>

            <div className="min-w-[220px] flex-1">
              <label className="block text-[11px] uppercase tracking-[0.2em] text-slate-500">
                To
              </label>
              <button
                type="button"
                onClick={() =>
                  !toPickerLocked &&
                  setOpenRangePicker((current) => (current === 'to' ? null : 'to'))
                }
                disabled={toPickerLocked}
                className={cx(
                  'mt-2 flex w-full items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-left text-sm font-semibold text-slate-800 transition hover:border-orange-200 hover:bg-orange-50/50',
                  toPickerLocked && 'cursor-not-allowed opacity-60 hover:border-slate-200'
                )}
                aria-expanded={openRangePicker === 'to'}
              >
                <CalendarDays className="h-4 w-4 text-orange-500" />
                <span>{getPickerButtonLabel('to')}</span>
              </button>
            </div>

            {openRangePicker ? (
              <div className="absolute left-0 right-0 top-[calc(100%+12px)] z-30 rounded-[24px] border border-slate-200 bg-white p-4 shadow-2xl shadow-slate-900/12">
                <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-orange-600">
                      {openRangePicker === 'from' ? 'Choose start date' : 'Choose end date'}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      Available booking window: {formatLongDate(datePickerMin)} -{' '}
                      {formatLongDate(datePickerMax)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOpenRangePicker(null)}
                    className="self-start rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 sm:self-auto"
                  >
                    Close
                  </button>
                </div>

                <div className="grid gap-4 lg:grid-cols-2">
                  {datePickerMonths.map((month) => (
                    <div key={month.key} className="rounded-[20px] border border-slate-100 p-3">
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <div className="text-sm font-semibold text-slate-900">
                          {formatMonthYear(month.month)}
                        </div>
                        <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                          {pickerMonthBadges.get(getMonthKey(month.month))}
                        </span>
                      </div>
                      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                        {WEEKDAYS.map((day) => (
                          <div key={`${month.key}-${day}`} className="py-1">
                            {day}
                          </div>
                        ))}
                      </div>
                      <div className="mt-1 grid grid-cols-7 gap-1">
                        {month.cells.map((cell) => {
                          const dayTime = cell.day.getTime();
                          const monthContextDisabled =
                            activeTab === 'Date Range' &&
                            Boolean(rangeSelectionMonthKey) &&
                            getMonthKey(cell.day) !== rangeSelectionMonthKey;
                          const dateBoundaryDisabled =
                            dayTime < (openRangePicker === 'to' ? toPickerMinTime : pickerMinTime) ||
                            dayTime > pickerMaxTime;
                          const statusDisabled = RANGE_PICKER_BLOCKED_STATUSES.has(
                            cell.meta?.status
                          );
                          const disabled =
                            !cell.isCurrentMonth ||
                            monthContextDisabled ||
                            dateBoundaryDisabled ||
                            statusDisabled ||
                            (openRangePicker === 'from' && planSelectionLocked) ||
                            (openRangePicker === 'to' && toPickerLocked);
                          const selected = selectedDateKeySet.has(cell.key);
                          const isStart = pickerRangeStartTime === dayTime;
                          const isEnd = pickerRangeEndTime === dayTime;
                          const inSelectedRange =
                            pickerRangeStartTime &&
                            pickerRangeEndTime &&
                            dayTime > pickerRangeStartTime &&
                            dayTime < pickerRangeEndTime;

                          return (
                            <button
                              key={`${month.key}-${cell.key}`}
                              type="button"
                              disabled={disabled}
                              title={
                                monthContextDisabled
                                  ? 'Finish or clear the selected month before choosing another month.'
                                  : getRangePickerTitle(cell.meta, dateBoundaryDisabled)
                              }
                              onClick={() => selectRangePickerDate(openRangePicker, cell.day)}
                              className={cx(
                                'grid h-9 place-items-center rounded-xl text-sm font-semibold transition',
                                selected || isStart || isEnd
                                  ? 'bg-slate-950 text-white shadow-sm'
                                  : inSelectedRange
                                    ? 'bg-orange-50 text-orange-700'
                                    : 'bg-white text-slate-800 hover:bg-slate-50',
                                !cell.isCurrentMonth && 'opacity-0',
                                disabled &&
                                  cell.isCurrentMonth &&
                                  'cursor-not-allowed bg-slate-50 text-slate-300 hover:bg-slate-50',
                                monthContextDisabled &&
                                  cell.isCurrentMonth &&
                                  'opacity-45 ring-1 ring-slate-100',
                                cell.meta?.status === 'partial' &&
                                  cell.isCurrentMonth &&
                                  "after:mt-5 after:block after:h-1 after:w-4 after:rounded-full after:bg-slate-300 after:content-['']"
                              )}
                            >
                              {cell.day.getDate()}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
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
                  title={item.title}
                  disablePartial={activeTab === 'Date Range'}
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
