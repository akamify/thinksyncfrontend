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

function Badge({ status, children }) {
  const styles =
    status === 'full'
      ? 'border-red-200 bg-red-50 text-red-700'
      : status === 'partial'
        ? 'border-amber-200 bg-amber-50 text-amber-700'
        : status === 'closed' || status === 'locked'
          ? 'border-slate-200 bg-slate-100 text-slate-600'
          : 'border-emerald-200 bg-emerald-50 text-emerald-700';

  return (
    <span
      className={cx(
        'inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide',
        styles
      )}
    >
      {children}
    </span>
  );
}

function CalendarCellComponent({
  day,
  currentMonth,
  selectedDateKeys,
  continuousSelection = false,
  rangeStart,
  rangeEnd,
  onClick,
  meta,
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
  const isDisabled = readOnly || isPastCell || isClosedCell || isLockedCell || isFullCell;

  const badge = readOnly && selected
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
      className={cx(
        'min-h-[96px] rounded-2xl border p-3 text-left transition sm:min-h-[108px]',
        isDisabled && !(readOnly && selected)
          ? 'cursor-not-allowed border-zinc-200 bg-zinc-100 opacity-45'
          : readOnly && selected
            ? 'cursor-default border-teal-400 bg-white text-slate-900 shadow-sm ring-2 ring-teal-200'
          : 'hover:scale-[0.99] hover:shadow-sm',
        selected || rangeStartCell || rangeEndCell
          ? 'border-teal-400 bg-white text-slate-900 shadow-sm ring-2 ring-teal-200'
          : inRange
            ? 'border-teal-200 bg-teal-50 text-slate-900'
            : 'border-zinc-200 bg-white text-slate-900',
        !inMonth && 'opacity-40'
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className={cx('text-sm font-semibold', selected ? 'text-teal-600' : 'text-slate-900')}>
          {day.getDate()}
        </div>

        {!isDisabled ? (
          meta.status !== 'available' ? (
            <Badge status={meta.status}>{meta.status}</Badge>
          ) : (
            <span className="text-[11px] font-medium text-emerald-600">Open</span>
          )
        ) : (
          <span className="text-[11px] font-medium text-zinc-500">{badge}</span>
        )}
      </div>

      <div className="mt-5 text-[11px] text-slate-500">{badge}</div>

      {rangeStartCell || rangeEndCell ? (
        <div className="mt-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-teal-600">
          {rangeStartCell && rangeEndCell ? 'Range selected' : rangeStartCell ? 'From' : 'To'}
        </div>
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
    prev.meta.status === next.meta.status &&
    prev.meta.remaining === next.meta.remaining &&
    prev.meta.totalSlots === next.meta.totalSlots &&
    prev.meta.bookedQuantity === next.meta.bookedQuantity
  );
});
