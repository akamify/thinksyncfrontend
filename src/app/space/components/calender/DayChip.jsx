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
        'w-full rounded-xl border px-2 py-2 text-center transition sm:px-2.5 sm:py-2.5',
        disabled
          ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 opacity-55'
          : active
            ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
      )}
    >
      <div
        className={cx(
          'text-[10px] font-medium uppercase tracking-[0.18em]',
          active ? 'text-white/70' : 'text-slate-500'
        )}
      >
        {label}
      </div>
      <div
        className={cx(
          'mt-1 text-base font-semibold leading-none sm:text-lg',
          active ? 'text-white' : 'text-slate-900'
        )}
      >
        {dayNum}
      </div>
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
