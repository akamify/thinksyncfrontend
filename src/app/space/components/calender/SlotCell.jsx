import React from "react";
import { CheckCircle2, Lock } from "lucide-react";
import { cx } from "../../../../utils/calendar";

export default function SlotCell({ slot, available, selected, onClick, compact = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!available}
      className={cx(
        "w-full rounded-2xl border px-3 py-3 text-left transition duration-150",
        available
          ? "border-white/10 bg-zinc-950 hover:border-teal-400/40 hover:bg-zinc-900"
          : "cursor-not-allowed border-white/5 bg-zinc-800/60 opacity-70",
        selected && "ring-2 ring-teal-400",
        compact && "px-2 py-2"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="text-sm font-semibold text-white">{slot.label}</div>
          <div className="mt-1 text-[11px] text-zinc-400">{available ? "Tap to select" : "Booked"}</div>
        </div>

        {available ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-lime-400 px-2 py-1 text-[10px] font-bold text-zinc-950">
            <CheckCircle2 className="h-3 w-3" />
            Open
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-zinc-800 px-2 py-1 text-[10px] font-bold text-orange-200">
            <Lock className="h-3 w-3" />
            Busy
          </span>
        )}
      </div>
    </button>
  );
}