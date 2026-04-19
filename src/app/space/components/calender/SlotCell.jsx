import React from 'react';
import {
  CheckCircle2,
  Lock,
  XCircle,
  Clock3,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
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

function StatusPill({ kind }) {
  const base =
    'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[9px] font-bold uppercase tracking-widest ring-1 ring-inset transition-all duration-300';

  if (kind === 'past') {
    return (
      <span className={cx(base, 'bg-zinc-800/30 text-zinc-600 ring-white/[0.03]')}>
        <XCircle className="h-2.5 w-2.5" />
        Past
      </span>
    );
  }

  if (kind === 'booked') {
    return (
      <span className={cx(base, 'bg-rose-500/5 text-rose-400/90 ring-rose-500/20')}>
        <Lock className="h-2.5 w-2.5" />
        Booked
      </span>
    );
  }

  if (kind === 'open') {
    return (
      <span
        className={cx(
          base,
          'bg-emerald-500/10 text-emerald-400 ring-emerald-500/20 shadow-[0_0_12px_rgba(16,185,129,0.05)]'
        )}
      >
        <CheckCircle2 className="h-2.5 w-2.5" />
        Available
      </span>
    );
  }

  return (
    <span className={cx(base, 'bg-zinc-800/40 text-zinc-500 ring-white/[0.03]')}>
      <Clock3 className="h-2.5 w-2.5" />
      Closed
    </span>
  );
}

function SlotCellComponent({ slot, available, selected, onClick, compact = false, booked }) {
  const past = React.useMemo(
    () => (typeof slot?.isPast === 'boolean' ? slot.isPast : isPastSlot(slot?.label)),
    [slot?.isPast, slot?.label]
  );

  const isBooked = typeof booked === 'boolean' ? booked : !available && !past;
  const isOpen = available && !past && !isBooked;
  const disabled = past || isBooked || !isOpen;

  const subtitle = past
    ? 'Time has already passed'
    : isBooked
      ? 'Slot is currently reserved'
      : isOpen
        ? 'Available for booking'
        : 'Unavailable';

  const statusKind = past ? 'past' : isBooked ? 'booked' : isOpen ? 'open' : 'closed';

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
        'group relative w-full overflow-hidden rounded-2xl border text-left',
        'transition-all duration-500 ease-[cubic-bezier(0.25,1,0.5,1)]',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/30',
        'active:scale-[0.98]',
        compact ? 'p-2.5' : 'p-3.5',
        past
          ? 'cursor-not-allowed border-zinc-800/30 bg-zinc-900/10 opacity-40'
          : isBooked
            ? 'cursor-not-allowed border-zinc-800/50 bg-zinc-900/20 opacity-60'
            : isOpen
              ? 'border-zinc-800 bg-zinc-950/30 hover:border-zinc-700 hover:bg-zinc-900/40 ring-1 ring-transparent hover:ring-white/[0.02]'
              : 'cursor-not-allowed border-zinc-800 bg-zinc-900/30',
        selected &&
          !disabled &&
          'border-indigo-500/50 bg-indigo-500/[0.06] shadow-[0_0_40px_-15px_rgba(99,102,241,0.3)] ring-1 ring-indigo-400/20'
      )}
    >
      <div
        className={cx(
          'pointer-events-none absolute inset-0 transition-opacity duration-700',
          isOpen &&
            'group-hover:opacity-100 bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.08),transparent_50%)]',
          selected &&
            !disabled &&
            'opacity-100 bg-[radial-gradient(circle_at_bottom_left,rgba(139,92,246,0.12),transparent_50%)]'
        )}
      />

      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              className={cx(
                'text-sm font-bold tracking-tight transition-all duration-300',
                selected ? 'text-indigo-300 translate-x-0.5' : 'text-zinc-100'
              )}
            >
              {slot?.label}
            </span>

            {selected && !disabled && (
              <span className="flex items-center animate-pulse">
                <Sparkles className="h-3 w-3 text-indigo-400" />
              </span>
            )}
          </div>

          <div
            className={cx(
              'mt-1 text-[10px] font-medium tracking-wide leading-tight transition-colors duration-300',
              selected ? 'text-indigo-200/40' : 'text-zinc-600'
            )}
          >
            {subtitle}
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-2.5">
          {selected && !disabled ? (
            <span className="inline-flex items-center rounded-full bg-gradient-to-br from-indigo-500 to-indigo-600 px-2.5 py-0.5 text-[8px] font-extrabold uppercase tracking-widest text-white shadow-lg shadow-indigo-500/20">
              Selected
            </span>
          ) : (
            <StatusPill kind={statusKind} />
          )}

          {isOpen && !compact && (
            <div className="inline-flex items-center gap-0.5 text-[9px] font-bold uppercase tracking-widest text-zinc-600 transition-all group-hover:translate-x-0.5 group-hover:text-indigo-400">
              Active
              <ChevronRight className="h-2.5 w-2.5 transition-transform group-hover:translate-x-0.5" />
            </div>
          )}
        </div>
      </div>

      {isOpen && !disabled && (
        <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/[0.02] to-transparent transition-transform duration-1000 group-hover:translate-x-full" />
      )}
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