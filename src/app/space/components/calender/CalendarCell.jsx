import React from "react";
import {
  cx,
  formatLongDate,
  isPastDate,
  isSameMonth,
  isSameDay,
  isWithinRange,
  isRangeStart,
  isRangeEnd,
} from "../../../../utils/calendar";

function Badge({ status, children }) {
  const styles =
    status === "full"
      ? "border-red-200 bg-red-50 text-red-700"
      : status === "partial"
        ? "border-amber-200 bg-amber-50 text-amber-700"
        : "border-emerald-200 bg-emerald-50 text-emerald-700";

  return (
    <span
      className={cx(
        "inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
        styles
      )}
    >
      {children}
    </span>
  );
}

export default function CalendarCell({
  day,
  currentMonth,
  selectedDate,
  rangeStart,
  rangeEnd,
  onClick,
  meta,
}) {
  const past = isPastDate(day);
  const inMonth = isSameMonth(day, currentMonth);
  const selected = isSameDay(day, selectedDate);
  const inRange = isWithinRange(day, rangeStart, rangeEnd);
  const rangeStartCell = isRangeStart(day, rangeStart, rangeEnd);
  const rangeEndCell = isRangeEnd(day, rangeStart, rangeEnd);

  const isPastCell = past || meta.status === "past";

  const badge =
    isPastCell
      ? "Past"
      : meta.status === "full"
        ? "Full"
        : meta.status === "partial"
          ? `${meta.remaining} left`
          : "Open";

  return (
    <button
      type="button"
      disabled={isPastCell}
      onClick={onClick}
      className={cx(
        "min-h-[96px] rounded-2xl border p-3 text-left transition sm:min-h-[108px]",
        isPastCell
          ? "cursor-not-allowed border-zinc-200 bg-zinc-100 opacity-45"
          : "hover:scale-[0.99] hover:shadow-sm",
        selected || rangeStartCell || rangeEndCell
          ? "border-teal-400 bg-white text-slate-900 shadow-sm ring-2 ring-teal-200"
          : inRange
            ? "border-teal-200 bg-teal-50 text-slate-900"
            : "border-zinc-200 bg-white text-slate-900",
        !inMonth && "opacity-40"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div
          className={cx(
            "text-sm font-semibold",
            selected ? "text-teal-600" : "text-slate-900"
          )}
        >
          {day.getDate()}
        </div>

        {!isPastCell ? (
          meta.status !== "available" ? (
            <Badge status={meta.status}>{meta.status}</Badge>
          ) : (
            <span className="text-[11px] font-medium text-emerald-600">Open</span>
          )
        ) : (
          <span className="text-[11px] font-medium text-zinc-500">Past</span>
        )}
      </div>

      <div className="mt-5 text-[11px] text-slate-500">{badge}</div>

      {rangeStartCell || rangeEndCell ? (
        <div className="mt-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-teal-600">
          {rangeStartCell && rangeEndCell ? "Range selected" : rangeStartCell ? "From" : "To"}
        </div>
      ) : null}
    </button>
  );
}