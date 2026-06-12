import React from 'react';
import { cx } from '../../../../utils/calendar';

// --- Logic Helpers ---
function getSlotStartLabel(label) {
  if (!label) return '';
  const text = String(label).trim();
  const startPart = text.includes(' - ') ? text.split(' - ')[0] : text;
  return startPart.trim().toUpperCase();
}

function parseSlotHour(label) {
  const text = getSlotStartLabel(label);
  const match = text.match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)$/);
  if (!match) return null;

  let hour = Number(match[1]);
  const minute = match[2] ? Number(match[2]) : 0;
  const meridian = match[3];

  if (hour === 12) hour = 0;
  if (meridian === 'PM') hour += 12;

  return { hour, minute };
}

function isPastSlot(label) {
  const parsed = parseSlotHour(label);
  if (!parsed) return false;

  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const slotMinutes = parsed.hour * 60 + parsed.minute;

  return slotMinutes < currentMinutes;
}

function SlotCellComponent({ slot, available, selected, onClick, compact = false, booked }) {
  const past = React.useMemo(
    () => (typeof slot?.isPast === 'boolean' ? slot.isPast : isPastSlot(slot?.label)),
    [slot?.isPast, slot?.label]
  );

  const isBooked = typeof booked === 'boolean' ? booked : !available && !past;
  const isOpen = available && !past && !isBooked;
  const disabled = past || isBooked || !isOpen;
  const isSelected = selected && !disabled;

  return (
    <button
      type="button"
      onClick={(e) => {
        if (disabled) return;
        onClick?.();
        e.currentTarget.blur();
      }}
      disabled={disabled}
      aria-pressed={selected && !disabled}
      className={cx(
        'group relative w-full overflow-hidden rounded-xl border text-left',
        'transition duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400/40 active:scale-[0.99]',
        compact ? 'min-h-[56px] px-3 py-2.5' : 'min-h-[64px] px-4 py-3',
        isSelected
          ? 'border-slate-900 bg-slate-900 text-white shadow-sm ring-1 ring-slate-900/10 hover:border-slate-900 hover:bg-slate-900'
          : past
          ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 opacity-55'
          : isBooked
            ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 opacity-55'
            : isOpen
              ? 'border-slate-200 bg-white text-slate-900 hover:border-slate-300 hover:bg-slate-50'
              : 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 opacity-55'
      )}
    >
      <div className="relative flex min-h-full items-center">
        <span
          className={cx(
            'block w-full truncate text-sm font-semibold tracking-tight',
            isSelected ? 'text-white' : disabled ? 'text-slate-400' : 'text-slate-900'
          )}
        >
          {slot?.label}
        </span>
      </div>
    </button>
  );
}

export default React.memo(SlotCellComponent, (prev, next) => {
  return (
    prev.onClick === next.onClick &&
    prev.available === next.available &&
    prev.selected === next.selected &&
    prev.compact === next.compact &&
    prev.booked === next.booked &&
    prev.slot?.id === next.slot?.id &&
    prev.slot?.label === next.slot?.label &&
    prev.slot?.isPast === next.slot?.isPast
  );
});
