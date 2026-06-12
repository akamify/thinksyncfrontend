'use client';

function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

export default function ShopAddonQuantityControl({
  quantity = 1,
  onDecrease,
  onIncrease,
  disableDecrease = false,
  disableIncrease = false,
  className = '',
  compact = false,
}) {
  return (
    <div
      className={cn(
        'inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700',
        compact ? 'h-10 px-1.5' : 'h-11 px-1.5',
        className
      )}
    >
      <button
        type="button"
        onClick={onDecrease}
        disabled={disableDecrease}
        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-lg font-semibold transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-40"
        aria-label="Decrease quantity"
      >
        -
      </button>

      <span className="min-w-[28px] text-center text-sm font-semibold">{quantity}</span>

      <button
        type="button"
        onClick={onIncrease}
        disabled={disableIncrease}
        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-lg font-semibold transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-40"
        aria-label="Increase quantity"
      >
        +
      </button>
    </div>
  );
}
