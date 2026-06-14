import React from 'react';
import {
  cx,
  isPastDate,
  isSameMonth,
  isWithinRange,
  isRangeStart,
  isRangeEnd,
  toDateKey,
} from '../../../../utils/calendar';

function CalendarCellComponent({
  day,
  currentMonth,
  selectedDateKeys,
  continuousSelection = false,
  rangeStart,
  rangeEnd,
  onClick,
  meta,
  title = '',
  disablePartial = false,
  readOnly = false,
}) {
  const key = toDateKey(day);
  const past = isPastDate(day);
  const inMonth = isSameMonth(day, currentMonth);
  const selected = Boolean(selectedDateKeys?.has?.(key));
  const inRange = continuousSelection && isWithinRange(day, rangeStart, rangeEnd);
  const rangeStartCell = isRangeStart(day, rangeStart, rangeEnd);
  const rangeEndCell = isRangeEnd(day, rangeStart, rangeEnd);

  const isPastCell = past || meta.status === 'past';
  const isClosedCell = meta.status === 'closed';
  const isLockedCell = meta.status === 'locked';
  const isFullCell = meta.status === 'full';
  const isPartialCell = meta.status === 'partial';
  const isPartialBlocked = disablePartial && isPartialCell;
  const isDisabled =
    readOnly ||
    isPastCell ||
    isClosedCell ||
    isLockedCell ||
    isFullCell;

  const badge =
    readOnly && selected
      ? 'Selected'
      : isPastCell
        ? 'Past'
        : isClosedCell
          ? 'Closed'
          : isLockedCell
            ? 'Window'
            : meta.status === 'full'
              ? 'Full'
              : meta.status === 'partial'
                ? `${meta.remaining} left`
                : 'Open';

  return (
    <button
      type="button"
      disabled={isDisabled}
      onClick={onClick}
      title={title}
      className={cx(
        'min-h-[72px] rounded-xl border p-2.5 text-left transition sm:min-h-[80px] sm:p-3',
        (isDisabled || isPartialBlocked) && !(readOnly && selected)
          ? 'cursor-not-allowed border-zinc-200 bg-zinc-100 opacity-45'
          : readOnly && selected
            ? 'cursor-default border-slate-900 bg-slate-900 text-white shadow-sm ring-2 ring-slate-200'
            : 'hover:scale-[0.99] hover:shadow-sm',
        selected || rangeStartCell || rangeEndCell
          ? 'border-slate-900 bg-slate-900 text-white shadow-sm ring-2 ring-slate-200'
          : inRange
            ? 'border-slate-300 bg-slate-50 text-slate-900'
            : 'border-zinc-200 bg-white text-slate-900',
        !inMonth && 'opacity-40'
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div
          className={cx(
            'text-sm font-semibold',
            selected || rangeStartCell || rangeEndCell ? 'text-white' : 'text-slate-900'
          )}
        >
          {day.getDate()}
        </div>
      </div>

      {rangeStartCell || rangeEndCell ? (
        <div
          className={cx(
            'mt-4 h-1.5 w-8 rounded-full',
            selected || rangeStartCell || rangeEndCell ? 'bg-white/70' : 'bg-slate-300'
          )}
        />
      ) : meta.status === 'partial' && !isDisabled ? (
        <div className="mt-4 h-1.5 w-6 rounded-full bg-slate-300" />
      ) : null}
    </button>
  );
}

export default React.memo(CalendarCellComponent, (prev, next) => {
  return (
    prev.onClick === next.onClick &&
    prev.readOnly === next.readOnly &&
    prev.continuousSelection === next.continuousSelection &&
    toDateKey(prev.day) === toDateKey(next.day) &&
    toDateKey(prev.currentMonth) === toDateKey(next.currentMonth) &&
    prev.rangeStart?.getTime?.() === next.rangeStart?.getTime?.() &&
    prev.rangeEnd?.getTime?.() === next.rangeEnd?.getTime?.() &&
    prev.selectedDateKeys === next.selectedDateKeys &&
    prev.title === next.title &&
    prev.disablePartial === next.disablePartial &&
    prev.meta.status === next.meta.status &&
    prev.meta.remaining === next.meta.remaining &&
    prev.meta.totalSlots === next.meta.totalSlots &&
    prev.meta.bookedQuantity === next.meta.bookedQuantity
  );
});
