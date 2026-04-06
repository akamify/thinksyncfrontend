"use client";

import { X } from "lucide-react";

export default function BookingDrawer({
  open,
  onClose,
  children,
  title = "My Booking",
  variant = "mobile", // "mobile" | "desktop"
  desktopWidth = 420,
  closable = true,
}) {
  const isSponsored = title === "Sponsored";
  const showClose = closable && !isSponsored;

  const getDesktopSubtitle = () => {
    if (title === "Offers") return "Best deals for this space";
    if (title === "Sponsored") return "Recommended by platform";
    return null;
  };

  const getMobileHeight = () => {
    if (title === "Offers") return "52dvh";
    if (title === "Sponsored") return "44dvh";
    return "84dvh";
  };

  if (variant === "desktop") {
    return (
      <div
        className={`hidden lg:block fixed right-0 top-[80px] z-50 h-[calc(100dvh-80px)] transform transition-transform duration-300 ease-in-out ${
          open ? "translate-x-0" : "translate-x-full pointer-events-none"
        }`}
        style={{
          width: `min(${desktopWidth}px, calc(100vw - 16px))`,
        }}
        aria-hidden={!open}
      >
        <div className="flex h-full flex-col overflow-hidden rounded-l-[28px] border border-slate-100 bg-white shadow-[0_24px_70px_rgba(15,23,42,0.14)]">
          <div className="flex items-center justify-between border-b border-orange-100 bg-white px-4 py-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
              {getDesktopSubtitle() && (
                <p className="text-xs text-slate-500">{getDesktopSubtitle()}</p>
              )}
            </div>

            {showClose && (
              <button
                type="button"
                onClick={onClose}
                className="grid h-9 w-9 place-items-center rounded-full transition hover:bg-slate-100"
                aria-label={`Close ${title}`}
              >
                <X size={20} />
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-4">{children}</div>
        </div>
      </div>
    );
  }

  if (!open) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/35 backdrop-blur-[2px]"
        onClick={showClose ? onClose : undefined}
      />

      <div
        className="fixed inset-x-0 bottom-0 z-50 w-full overflow-hidden rounded-t-[28px] bg-white shadow-[0_-24px_70px_rgba(15,23,42,0.18)] sm:rounded-t-[28px]"
        style={{
          height: getMobileHeight(),
        }}
      >
        <div className="flex items-center justify-between border-b border-orange-100 bg-white px-4 py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 sm:text-lg">
              {title}
            </h2>
            {title === "Offers" && (
              <p className="text-[11px] text-slate-500">Tap a deal to continue</p>
            )}
            {title === "Sponsored" && (
              <p className="text-[11px] text-slate-500">
                Promoted features and upgrades
              </p>
            )}
          </div>

          {showClose && (
            <button
              type="button"
              onClick={onClose}
              className="grid h-9 w-9 place-items-center rounded-full transition hover:bg-slate-100"
              aria-label={`Close ${title}`}
            >
              <X size={20} />
            </button>
          )}
        </div>

        <div
          className={`overflow-y-auto px-4 py-4 ${
            title === "Offers"
              ? "h-[calc(52dvh-72px)]"
              : title === "Sponsored"
              ? "h-[calc(44dvh-72px)]"
              : "h-[calc(84dvh-72px)]"
          }`}
        >
          {children}
        </div>
      </div>
    </>
  );
}