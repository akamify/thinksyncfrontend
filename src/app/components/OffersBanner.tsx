"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import {
  BadgePercent,
  Check,
  Clipboard,
  Clock3,
  Copy,
  Gift,
  Sparkles,
  Tag,
} from "lucide-react";
import { getMarketplaceContent } from "@/lib/marketplaceContent";

interface Offer {
  _id?: string;
  id?: string | number;
  title: string;
  excerpt?: string;
  content?: string;
  code?: string;
  discountType?: "percentage" | "flat" | "special";
  discountValue?: number;
  validTill?: string;
  firstBookingOnly?: boolean;
}

const AUTOPLAY_DELAY = 6000;
const MAX_VISIBLE_OFFERS = 4;

const fallbackOffers: Offer[] = [
  {
    id: "first-booking",
    title: "First booking discount",
    excerpt:
      "Save on your first workspace booking with a marketplace-wide welcome offer.",
    code: "FIRSTBOOKING",
    discountType: "percentage",
    discountValue: 10,
    firstBookingOnly: true,
  },
  {
    id: "team-plan",
    title: "Team plan savings",
    excerpt:
      "Get better value when your team books managed or long-term workspace plans.",
    code: "TEAM20",
    discountType: "percentage",
    discountValue: 20,
  },
];

function getOfferId(offer: Offer, index: number) {
  return String(
    offer._id ||
      offer.id ||
      `${offer.title}-${index}`
  );
}

function getOfferDescription(offer: Offer) {
  return (
    offer.excerpt ||
    offer.content ||
    "Explore this marketplace workspace offer."
  );
}

function getDiscountLabel(offer: Offer) {
  const value = Number(offer.discountValue || 0);

  if (offer.discountType === "flat") {
    return `₹${value.toLocaleString("en-IN")} off`;
  }

  if (offer.discountType === "special") {
    return offer.code || "Special offer";
  }

  return `${value}% off`;
}

function formatDate(value?: string) {
  if (!value) return "Ongoing";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Ongoing";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function OfferSelectorCard({
  offer,
  index,
  active,
  onClick,
  reduceMotion,
}: {
  offer: Offer;
  index: number;
  active: boolean;
  onClick: () => void;
  reduceMotion: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`View offer ${offer.title}`}
      aria-current={active ? "true" : undefined}
      className={[
        "group relative w-full overflow-hidden rounded-2xl",
        "border px-4 py-4 text-left",
        "outline-none transition-all duration-300",
        "focus-visible:ring-4 focus-visible:ring-indigo-300/20",
        active
          ? [
              "border-white/20 bg-white/[0.1]",
              "shadow-[0_16px_38px_rgba(2,6,23,0.2)]",
            ].join(" ")
          : [
              "border-white/[0.07] bg-white/[0.035]",
              "hover:border-white/15 hover:bg-white/[0.07]",
            ].join(" "),
      ].join(" ")}
    >
      {active ? (
        <motion.div
          layoutId="active-offer-selector"
          transition={
            reduceMotion
              ? { duration: 0 }
              : {
                  type: "spring",
                  stiffness: 350,
                  damping: 32,
                }
          }
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(99,102,241,0.23),transparent_52%)]"
        />
      ) : null}

      <div className="relative flex items-start gap-3">
        <div
          className={[
            "flex h-10 w-10 shrink-0 items-center justify-center",
            "rounded-xl border transition-all duration-300",
            active
              ? "border-indigo-300/20 bg-indigo-400/15 text-indigo-200"
              : "border-white/10 bg-white/[0.06] text-slate-400 group-hover:text-white",
          ].join(" ")}
        >
          <Gift className="h-[18px] w-[18px]" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p
                className={[
                  "text-[10px] font-extrabold uppercase tracking-[0.14em]",
                  active
                    ? "text-indigo-200"
                    : "text-slate-500",
                ].join(" ")}
              >
                Offer {String(index + 1).padStart(2, "0")}
              </p>

              <h3
                className={[
                  "mt-1 line-clamp-1 text-sm font-extrabold",
                  "transition-colors duration-300",
                  active
                    ? "text-white"
                    : "text-slate-300 group-hover:text-white",
                ].join(" ")}
              >
                {offer.title}
              </h3>
            </div>

            <span
              className={[
                "shrink-0 rounded-full px-2.5 py-1",
                "text-[10px] font-extrabold uppercase",
                "tracking-[0.08em] transition-all duration-300",
                active
                  ? "bg-indigo-500 text-white"
                  : "bg-white/10 text-slate-300",
              ].join(" ")}
            >
              {getDiscountLabel(offer)}
            </span>
          </div>

          <p
            className={[
              "mt-2 line-clamp-2 text-xs leading-5",
              active
                ? "text-slate-300"
                : "text-slate-500",
            ].join(" ")}
          >
            {getOfferDescription(offer)}
          </p>
        </div>
      </div>
    </button>
  );
}

export default function OffersBanner() {
  const reduceMotion = useReducedMotion();
  const timerRef = useRef<number | null>(null);
  const copiedTimerRef = useRef<number | null>(null);

  const [offers, setOffers] =
    useState<Offer[]>(fallbackOffers);
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedCode, setCopiedCode] = useState("");
  const [paused, setPaused] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);

  const offerCards = useMemo(
    () => offers.slice(0, MAX_VISIBLE_OFFERS),
    [offers]
  );

  const activeOffer =
    offerCards[activeIndex] || offerCards[0];

  const activeOfferId = activeOffer
    ? getOfferId(activeOffer, activeIndex)
    : "";

  const autoplayPaused =
    reduceMotion ||
    paused ||
    !pageVisible ||
    offerCards.length <= 1;

  useEffect(() => {
    let mounted = true;

    getMarketplaceContent("offers", { limit: 8 })
      .then(({ items }) => {
        if (!mounted) return;

        if (Array.isArray(items) && items.length > 0) {
          setOffers(items);
        } else {
          setOffers(fallbackOffers);
        }
      })
      .catch(() => {
        if (mounted) {
          setOffers(fallbackOffers);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    setActiveIndex((current) => {
      if (offerCards.length === 0) return 0;
      return Math.min(current, offerCards.length - 1);
    });
  }, [offerCards.length]);

  useEffect(() => {
    if (autoplayPaused) return undefined;

    timerRef.current = window.setTimeout(() => {
      setActiveIndex((current) => {
        return (current + 1) % offerCards.length;
      });
    }, AUTOPLAY_DELAY);

    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, [
    activeIndex,
    autoplayPaused,
    offerCards.length,
  ]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      setPageVisible(
        document.visibilityState === "visible"
      );
    };

    handleVisibilityChange();

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    return () => {
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }

      if (copiedTimerRef.current) {
        window.clearTimeout(copiedTimerRef.current);
      }
    };
  }, []);

  const copyCode = useCallback(
    async (code = "") => {
      if (!code) return;

      try {
        if (
          typeof navigator !== "undefined" &&
          navigator.clipboard &&
          window.isSecureContext
        ) {
          await navigator.clipboard.writeText(code);
        } else {
          const textarea =
            document.createElement("textarea");

          textarea.value = code;
          textarea.style.position = "fixed";
          textarea.style.opacity = "0";
          textarea.style.pointerEvents = "none";

          document.body.appendChild(textarea);
          textarea.focus();
          textarea.select();

          document.execCommand("copy");
          document.body.removeChild(textarea);
        }

        setCopiedCode(code);

        if (copiedTimerRef.current) {
          window.clearTimeout(copiedTimerRef.current);
        }

        copiedTimerRef.current =
          window.setTimeout(() => {
            setCopiedCode("");
          }, 2000);
      } catch {
        setCopiedCode("");
      }
    },
    []
  );

  if (!activeOffer || offerCards.length === 0) {
    return null;
  }

  return (
    <section
      id="marketplace-offers"
      className={[
        "relative isolate w-full overflow-hidden",
        "bg-gradient-to-b from-white via-slate-50/70 to-white",
        "px-4 py-12 sm:px-6 sm:py-14",
        "lg:px-8 lg:py-16",
      ].join(" ")}
    >
      <div className="pointer-events-none absolute -left-40 top-10 -z-10 h-96 w-96 rounded-full bg-indigo-100/70 blur-[120px]" />

      <div className="pointer-events-none absolute -right-40 bottom-0 -z-10 h-96 w-96 rounded-full bg-violet-100/70 blur-[120px]" />

      <div className="mx-auto w-full max-w-[85rem]">
        <div
          className={[
            "relative overflow-hidden rounded-[30px]",
            "border border-slate-800/80",
            "bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950",
            "text-white",
            "shadow-[0_30px_90px_rgba(15,23,42,0.2)]",
            "sm:rounded-[34px]",
          ].join(" ")}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={(event) => {
            if (
              !event.currentTarget.contains(
                event.relatedTarget
              )
            ) {
              setPaused(false);
            }
          }}
        >
          <div className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full bg-indigo-500/25 blur-[100px]" />

          <div className="pointer-events-none absolute -bottom-40 right-0 h-96 w-96 rounded-full bg-violet-500/15 blur-[110px]" />

          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.08),transparent_36%)]" />

          <div className="relative grid gap-6 p-5 sm:p-7 lg:grid-cols-[minmax(0,1.15fr)_minmax(360px,0.85fr)] lg:gap-8 lg:p-9 xl:p-10">
            <div className="flex min-h-[230px] flex-col justify-center lg:min-h-[270px]">
              <AnimatePresence
                mode="wait"
                initial={false}
              >
                <motion.div
                  key={activeOfferId}
                  initial={
                    reduceMotion
                      ? false
                      : {
                          opacity: 0,
                          y: 14,
                        }
                  }
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  exit={
                    reduceMotion
                      ? undefined
                      : {
                          opacity: 0,
                          y: -10,
                        }
                  }
                  transition={{
                    duration: reduceMotion ? 0 : 0.35,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <div
                    className={[
                      "inline-flex items-center gap-2 rounded-full",
                      "border border-indigo-300/20 bg-indigo-400/10",
                      "px-3 py-1.5 text-[10px] font-extrabold",
                      "uppercase tracking-[0.16em] text-indigo-200",
                      "backdrop-blur-xl sm:text-[11px]",
                    ].join(" ")}
                  >
                    <Tag className="h-3.5 w-3.5" />
                    Marketplace offer
                  </div>

                  <div className="mt-5 flex items-center gap-3">
                    <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-white/45">
                      Limited offer
                    </span>

                    <span className="h-px w-10 bg-white/20" />

                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                      <span className="relative flex h-1.5 w-1.5">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      </span>
                      Available now
                    </span>
                  </div>

                  <h2
                    className={[
                      "mt-4 max-w-3xl text-3xl font-black",
                      "leading-[1.08] tracking-[-0.045em] text-white",
                      "sm:text-4xl lg:text-5xl xl:text-[56px]",
                    ].join(" ")}
                  >
                    {activeOffer.title}
                  </h2>

                  <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base sm:leading-8">
                    {getOfferDescription(activeOffer)}
                  </p>

                  <div className="mt-6 flex flex-wrap gap-2">
                    <span
                      className={[
                        "inline-flex items-center gap-2 rounded-full",
                        "border border-white/10 bg-white/[0.07]",
                        "px-3 py-2 text-xs font-bold text-white/85",
                        "backdrop-blur-xl",
                      ].join(" ")}
                    >
                      <BadgePercent className="h-3.5 w-3.5 text-indigo-300" />
                      {getDiscountLabel(activeOffer)}
                    </span>

                    <span
                      className={[
                        "inline-flex items-center gap-2 rounded-full",
                        "border border-white/10 bg-white/[0.07]",
                        "px-3 py-2 text-xs font-bold text-white/85",
                        "backdrop-blur-xl",
                      ].join(" ")}
                    >
                      <Clock3 className="h-3.5 w-3.5 text-indigo-300" />
                      Valid till{" "}
                      {formatDate(activeOffer.validTill)}
                    </span>

                    {activeOffer.firstBookingOnly ? (
                      <span
                        className={[
                          "inline-flex items-center gap-2 rounded-full",
                          "border border-white/10 bg-white/[0.07]",
                          "px-3 py-2 text-xs font-bold text-white/85",
                          "backdrop-blur-xl",
                        ].join(" ")}
                      >
                        <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                        First booking only
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                    {activeOffer.code ? (
                      <div
                        className={[
                          "inline-flex min-h-[52px] items-center",
                          "overflow-hidden rounded-2xl",
                          "border border-white/10 bg-white/[0.06]",
                          "backdrop-blur-xl",
                        ].join(" ")}
                      >
                        <span className="border-r border-white/10 px-4 text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
                          Promo code
                        </span>

                        <code className="px-4 text-sm font-black tracking-[0.13em] text-indigo-200 sm:text-base">
                          {activeOffer.code}
                        </code>
                      </div>
                    ) : null}

                    <button
                      type="button"
                      onClick={() =>
                        copyCode(activeOffer.code)
                      }
                      disabled={!activeOffer.code}
                      className={[
                        "group inline-flex min-h-[52px] items-center",
                        "justify-center gap-2 rounded-2xl",
                        "bg-white px-5 text-sm font-extrabold",
                        "text-slate-950 shadow-[0_14px_34px_rgba(0,0,0,0.22)]",
                        "transition-all duration-300",
                        "hover:-translate-y-0.5 hover:bg-indigo-50",
                        "focus:outline-none focus-visible:ring-4",
                        "focus-visible:ring-white/20",
                        "disabled:cursor-not-allowed disabled:opacity-45",
                        "disabled:hover:translate-y-0",
                      ].join(" ")}
                    >
                      {copiedCode === activeOffer.code ? (
                        <>
                          <Check className="h-4 w-4 text-emerald-600" />
                          Code copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" />
                          Copy code
                        </>
                      )}
                    </button>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="flex flex-col justify-center">
              <div className="mb-4 flex items-end justify-between gap-4">
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.17em] text-indigo-200">
                    Available offers
                  </p>

                  <h3 className="mt-1 text-lg font-extrabold text-white">
                    Choose an offer
                  </h3>
                </div>

                <span className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-[10px] font-bold text-white/55">
                  {activeIndex + 1} / {offerCards.length}
                </span>
              </div>

              <div className="space-y-2.5">
                {offerCards.map((offer, index) => (
                  <OfferSelectorCard
                    key={getOfferId(offer, index)}
                    offer={offer}
                    index={index}
                    active={index === activeIndex}
                    onClick={() => setActiveIndex(index)}
                    reduceMotion={Boolean(reduceMotion)}
                  />
                ))}
              </div>

              <div className="mt-4 flex items-center gap-1.5">
                {offerCards.map((offer, index) => (
                  <button
                    key={`indicator-${getOfferId(
                      offer,
                      index
                    )}`}
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    aria-label={`View ${offer.title}`}
                    aria-current={
                      index === activeIndex
                        ? "true"
                        : undefined
                    }
                    className={[
                      "h-1.5 rounded-full transition-all duration-300",
                      index === activeIndex
                        ? "w-7 bg-indigo-400"
                        : "w-1.5 bg-white/20 hover:bg-white/40",
                    ].join(" ")}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}