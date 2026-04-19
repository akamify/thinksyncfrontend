import React from 'react';
import { cx, formatDayShort, toDateKey } from '../../../../utils/calendar';

function DayChipComponent({ date, active, onClick, countText, disabled = false }) {
  const label = formatDayShort(date);
  const dayNum = date.getDate();

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cx(
        'min-w-[88px] rounded-2xl border px-3 py-2 text-center transition',
        disabled
          ? 'cursor-not-allowed border-white/5 bg-zinc-900/50 text-zinc-500 opacity-50'
          : active
            ? 'border-teal-400 bg-white/10 text-white'
            : 'border-white/10 bg-zinc-900 text-zinc-300 hover:bg-zinc-800'
      )}
    >
      <div className="text-[11px] uppercase tracking-[0.2em] text-zinc-400">{label}</div>

      <div className="mt-1 flex items-center justify-center gap-2">
        <span className="text-xl font-semibold leading-none">{dayNum}</span>
        <span
          className={cx(
            'inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold',
            active ? 'bg-teal-400 text-zinc-950' : 'bg-zinc-800 text-zinc-200'
          )}
        >
          {dayNum}
        </span>
      </div>

      <div className="mt-1 text-[11px] text-zinc-400">{countText}</div>
    </button>
  );
}

export default React.memo(DayChipComponent, (prev, next) => {
  return (
    prev.active === next.active &&
    prev.disabled === next.disabled &&
    prev.countText === next.countText &&
    prev.onClick === next.onClick &&
    toDateKey(prev.date) === toDateKey(next.date)
  );
});