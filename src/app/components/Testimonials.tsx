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
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Quote,
  Star,
  Users,
} from "lucide-react";
import { getMarketplaceContent } from "@/lib/marketplaceContent";

interface Testimonial {
  _id?: string;
  id?: number | string;
  title?: string;
  personName?: string;
  role?: string;
  company?: string;
  location?: string;
  rating?: number;
  content?: string;
  excerpt?: string;
  image?: {
    url?: string;
    alt?: string;
  };
}

const AUTOPLAY_DELAY = 6500;
const FALLBACK_IMAGE = "/testimonialsImg/image1.png";

const fallbackTestimonials: Testimonial[] = [
  {
    id: 1,
    personName: "Priya Sharma",
    role: "Founder",
    company: "Studio North",
    location: "Bengaluru",
    rating: 5,
    content:
      "ThinkSync helped us compare locations, shortlist offices, and book visits without losing a week to back-and-forth calls.",
    image: {
      url: "/testimonialsImg/image1.png",
      alt: "Priya Sharma",
    },
  },
  {
    id: 2,
    personName: "Rahul Mehta",
    role: "Operations Lead",
    company: "Vector Labs",
    location: "Mumbai",
    rating: 5,
    content:
      "The marketplace made private office discovery cleaner. We had pricing, location fit, and consultant support in one flow.",
    image: {
      url: "/testimonialsImg/image2.png",
      alt: "Rahul Mehta",
    },
  },
  {
    id: 3,
    personName: "Anjali Reddy",
    role: "Consultant",
    company: "Independent",
    location: "Hyderabad",
    rating: 4,
    content:
      "Short-term meeting rooms and team plans are easy to compare. The saved-space flow is especially useful for clients.",
    image: {
      url: "/testimonialsImg/image3.png",
      alt: "Anjali Reddy",
    },
  },
];

function getTestimonialId(
  item: Testimonial,
  index: number
) {
  return String(
    item._id ||
      item.id ||
      item.personName ||
      item.title ||
      `testimonial-${index}`
  );
}

function getName(item: Testimonial) {
  return (
    item.personName ||
    item.title ||
    "Workspace customer"
  );
}

function getImage(item: Testimonial) {
  return item.image?.url || FALLBACK_IMAGE;
}

function getContent(item: Testimonial) {
  return (
    item.content ||
    item.excerpt ||
    "A smooth and reliable workspace marketplace experience."
  );
}

function getRating(item: Testimonial) {
  const rating = Number(item.rating || 5);

  if (!Number.isFinite(rating)) {
    return 5;
  }

  return Math.min(5, Math.max(0, rating));
}

function getMeta(item: Testimonial) {
  return [item.role, item.company]
    .filter(Boolean)
    .join(" · ");
}

function RatingStars({
  rating,
  size = "normal",
}: {
  rating: number;
  size?: "small" | "normal";
}) {
  return (
    <div
      className="flex items-center gap-1"
      aria-label={`${rating.toFixed(1)} out of 5 stars`}
    >
      {Array.from({ length: 5 }).map(
        (_, index) => (
          <Star
            key={index}
            className={[
              size === "small"
                ? "h-3.5 w-3.5"
                : "h-[18px] w-[18px]",
              index < Math.round(rating)
                ? "fill-amber-400 text-amber-400"
                : "fill-transparent text-white/20",
            ].join(" ")}
          />
        )
      )}
    </div>
  );
}

function TestimonialSelector({
  testimonial,
  index,
  active,
  onClick,
}: {
  testimonial: Testimonial;
  index: number;
  active: boolean;
  onClick: () => void;
}) {
  const rating = getRating(testimonial);

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`View testimonial from ${getName(
        testimonial
      )}`}
      aria-current={active ? "true" : undefined}
      className={[
        "group relative w-full overflow-hidden rounded-2xl",
        "border p-4 text-left",
        "transition-all duration-300",
        "focus:outline-none focus-visible:ring-4",
        "focus-visible:ring-indigo-100",
        active
          ? [
              "border-indigo-200 bg-indigo-50",
              "shadow-[0_14px_34px_rgba(79,70,229,0.1)]",
            ].join(" ")
          : [
              "border-slate-200 bg-white",
              "shadow-[0_7px_24px_rgba(15,23,42,0.04)]",
              "hover:-translate-y-0.5",
              "hover:border-indigo-200",
              "hover:shadow-[0_12px_30px_rgba(15,23,42,0.08)]",
            ].join(" "),
      ].join(" ")}
    >
      {active ? (
        <div className="pointer-events-none absolute inset-y-3 left-0 w-1 rounded-r-full bg-indigo-600" />
      ) : null}

      <div className="flex items-start gap-3">
        <div
          className={[
            "relative h-12 w-12 shrink-0 overflow-hidden",
            "rounded-xl border bg-slate-100",
            active
              ? "border-indigo-200"
              : "border-slate-200",
          ].join(" ")}
        >
          <img
            src={getImage(testimonial)}
            alt={
              testimonial.image?.alt ||
              getName(testimonial)
            }
            loading="lazy"
            draggable={false}
            onError={(event) => {
              const image = event.currentTarget;

              if (
                image.getAttribute("src") ===
                FALLBACK_IMAGE
              ) {
                return;
              }

              image.onerror = null;
              image.src = FALLBACK_IMAGE;
            }}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p
                className={[
                  "truncate text-sm font-extrabold",
                  active
                    ? "text-indigo-950"
                    : "text-slate-950",
                ].join(" ")}
              >
                {getName(testimonial)}
              </p>

              <p className="mt-0.5 truncate text-xs font-medium text-slate-500">
                {getMeta(testimonial) ||
                  "Workspace customer"}
              </p>
            </div>

            <span
              className={[
                "inline-flex shrink-0 items-center gap-1",
                "rounded-full px-2.5 py-1",
                "text-[10px] font-extrabold",
                active
                  ? "bg-white text-amber-700"
                  : "bg-amber-50 text-amber-700",
              ].join(" ")}
            >
              <Star className="h-3 w-3 fill-current" />
              {rating.toFixed(1)}
            </span>
          </div>

          <p
            className={[
              "mt-2 line-clamp-2 text-xs leading-5",
              active
                ? "text-slate-700"
                : "text-slate-500",
            ].join(" ")}
          >
            {getContent(testimonial)}
          </p>

          {testimonial.location ? (
            <div className="mt-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400">
              <MapPin className="h-3 w-3" />
              {testimonial.location}
            </div>
          ) : null}
        </div>
      </div>
    </button>
  );
}

function NavigationButton({
  direction,
  onClick,
}: {
  direction: "left" | "right";
  onClick: () => void;
}) {
  const Icon =
    direction === "left"
      ? ChevronLeft
      : ChevronRight;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={
        direction === "left"
          ? "Previous testimonial"
          : "Next testimonial"
      }
      className={[
        "group inline-flex h-10 w-10 items-center justify-center",
        "rounded-xl border border-slate-200 bg-white",
        "text-slate-700",
        "shadow-[0_7px_20px_rgba(15,23,42,0.06)]",
        "transition-all duration-300",
        "hover:-translate-y-0.5 hover:border-indigo-200",
        "hover:bg-indigo-50 hover:text-indigo-700",
        "focus:outline-none focus-visible:ring-4",
        "focus-visible:ring-indigo-100",
      ].join(" ")}
    >
      <Icon className="h-5 w-5 transition-transform duration-300 group-hover:scale-110" />
    </button>
  );
}

export default function Testimonials() {
  const reduceMotion = useReducedMotion();
  const timerRef = useRef<number | null>(null);

  const [testimonials, setTestimonials] =
    useState<Testimonial[]>(
      fallbackTestimonials
    );

  const [activeIndex, setActiveIndex] =
    useState(0);

  const [direction, setDirection] =
    useState(1);

  const [paused, setPaused] = useState(false);
  const [pageVisible, setPageVisible] =
    useState(true);

  useEffect(() => {
    let mounted = true;

    getMarketplaceContent("testimonials", {
      limit: 10,
    })
      .then(({ items }) => {
        if (!mounted) return;

        if (
          Array.isArray(items) &&
          items.length > 0
        ) {
          setTestimonials(items);
        } else {
          setTestimonials(
            fallbackTestimonials
          );
        }
      })
      .catch(() => {
        if (mounted) {
          setTestimonials(
            fallbackTestimonials
          );
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    setActiveIndex((current) => {
      if (testimonials.length === 0) {
        return 0;
      }

      return Math.min(
        current,
        testimonials.length - 1
      );
    });
  }, [testimonials.length]);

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

  const autoplayPaused =
    reduceMotion ||
    paused ||
    !pageVisible ||
    testimonials.length <= 1;

  const moveBy = useCallback(
    (amount: number) => {
      if (!testimonials.length) return;

      setDirection(amount > 0 ? 1 : -1);

      setActiveIndex((current) => {
        return (
          (current +
            amount +
            testimonials.length) %
          testimonials.length
        );
      });
    },
    [testimonials.length]
  );

  const nextTestimonial = useCallback(() => {
    moveBy(1);
  }, [moveBy]);

  const previousTestimonial =
    useCallback(() => {
      moveBy(-1);
    }, [moveBy]);

  const goToTestimonial = useCallback(
    (nextIndex: number) => {
      if (nextIndex === activeIndex) return;

      setDirection(
        nextIndex > activeIndex ? 1 : -1
      );

      setActiveIndex(nextIndex);
    },
    [activeIndex]
  );

  useEffect(() => {
    if (autoplayPaused) return undefined;

    timerRef.current = window.setTimeout(
      () => {
        nextTestimonial();
      },
      AUTOPLAY_DELAY
    );

    return () => {
      if (timerRef.current) {
        window.clearTimeout(
          timerRef.current
        );
      }
    };
  }, [
    activeIndex,
    autoplayPaused,
    nextTestimonial,
  ]);

  const active =
    testimonials[activeIndex] ||
    testimonials[0];

  const averageRating = useMemo(() => {
    if (!testimonials.length) return 0;

    const total = testimonials.reduce(
      (sum, testimonial) =>
        sum + getRating(testimonial),
      0
    );

    return total / testimonials.length;
  }, [testimonials]);

  const slideVariants = useMemo(
    () => ({
      enter: (slideDirection: number) => ({
        opacity: 0,
        x:
          slideDirection > 0
            ? 22
            : -22,
      }),

      center: {
        opacity: 1,
        x: 0,
      },

      exit: (slideDirection: number) => ({
        opacity: 0,
        x:
          slideDirection > 0
            ? -18
            : 18,
      }),
    }),
    []
  );

  if (!active) return null;

  const activeRating = getRating(active);

  return (
    <section
      id="customer-stories"
      className={[
        "relative isolate w-full overflow-hidden",
        "bg-gradient-to-b from-white via-slate-50/75 to-white",
        "px-4 py-12 sm:px-6 sm:py-14",
        "lg:px-8 lg:py-16",
      ].join(" ")}
    >
      <div className="pointer-events-none absolute -left-40 top-10 -z-10 h-96 w-96 rounded-full bg-indigo-100/70 blur-[120px]" />

      <div className="pointer-events-none absolute -right-40 bottom-0 -z-10 h-96 w-96 rounded-full bg-sky-100/70 blur-[120px]" />

      <div className="mx-auto w-full max-w-[85rem]">
        <motion.div
          initial={
            reduceMotion
              ? false
              : {
                  opacity: 0,
                  y: 16,
                }
          }
          whileInView={
            reduceMotion
              ? undefined
              : {
                  opacity: 1,
                  y: 0,
                }
          }
          viewport={{
            once: true,
            amount: 0.2,
          }}
          transition={{
            duration: 0.5,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"
        >
          <div className="max-w-3xl">
            <div
              className={[
                "inline-flex items-center gap-2 rounded-full",
                "border border-indigo-100 bg-indigo-50",
                "px-3 py-1.5 text-[10px] font-extrabold",
                "uppercase tracking-[0.16em] text-indigo-700",
                "shadow-sm sm:text-[11px]",
              ].join(" ")}
            >
              <Quote className="h-3.5 w-3.5" />
              Customer stories
            </div>

            <h2
              className={[
                "mt-4 max-w-3xl text-2xl font-black",
                "leading-tight tracking-[-0.04em] text-slate-950",
                "sm:text-3xl lg:text-[42px]",
                "lg:leading-[1.14]",
              ].join(" ")}
            >
              Workspace decisions made with
              greater confidence
            </h2>

            <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
              See how businesses and professionals
              use the marketplace to discover, compare,
              and book the right workspace.
            </p>
          </div>

          <div className="hidden shrink-0 items-center gap-3 xl:flex">
            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-[0_8px_25px_rgba(15,23,42,0.05)]">
              <p className="text-[20px] font-bold uppercase tracking-[0.13em] text-slate-400">
                Customer stories
              </p>

             
            </div>

            <div className="rounded-2xl border border-amber-100 bg-amber-50 px-4 py-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-amber-700">
                Average rating
              </p>

              <p className="mt-1 flex items-center gap-1.5 text-sm font-extrabold text-amber-900">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {averageRating.toFixed(1)} out of 5
              </p>
            </div>
          </div>
        </motion.div>

        <div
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
          className="mt-9 grid items-stretch gap-5 lg:grid-cols-[minmax(0,1.08fr)_minmax(360px,0.92fr)]"
        >
          {/* Active testimonial */}
          <div
            className={[
              "relative min-h-[460px] overflow-hidden rounded-[30px]",
              "border border-slate-800/80",
              "bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950",
              "p-6 text-white",
              "shadow-[0_28px_80px_rgba(15,23,42,0.2)]",
              "sm:p-8 lg:p-9",
            ].join(" ")}
          >
            <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-indigo-500/25 blur-[100px]" />

            <div className="pointer-events-none absolute -bottom-28 right-0 h-72 w-72 rounded-full bg-sky-400/15 blur-[100px]" />

            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.08),transparent_38%)]" />

            <div className="absolute right-6 top-6 text-white/[0.06]">
              <Quote className="h-24 w-24 fill-current sm:h-32 sm:w-32" />
            </div>

            <AnimatePresence
              mode="wait"
              initial={false}
              custom={direction}
            >
              <motion.article
                key={getTestimonialId(
                  active,
                  activeIndex
                )}
                custom={direction}
                variants={slideVariants}
                initial={
                  reduceMotion
                    ? false
                    : "enter"
                }
                animate="center"
                exit={
                  reduceMotion
                    ? undefined
                    : "exit"
                }
                transition={{
                  duration: reduceMotion
                    ? 0
                    : 0.35,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="relative flex h-full min-h-[408px] flex-col"
              >
                <div className="flex items-start justify-between gap-5">
                  <div className="flex min-w-0 items-center gap-4">
                    <div
                      className={[
                        "h-16 w-16 shrink-0 overflow-hidden",
                        "rounded-2xl border border-white/15",
                        "bg-slate-800 shadow-lg",
                        "sm:h-[72px] sm:w-[72px]",
                      ].join(" ")}
                    >
                      <img
                        src={getImage(active)}
                        alt={
                          active.image?.alt ||
                          getName(active)
                        }
                        loading="eager"
                        draggable={false}
                        onError={(event) => {
                          const image =
                            event.currentTarget;

                          if (
                            image.getAttribute(
                              "src"
                            ) === FALLBACK_IMAGE
                          ) {
                            return;
                          }

                          image.onerror = null;
                          image.src =
                            FALLBACK_IMAGE;
                        }}
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="truncate text-lg font-black text-white sm:text-xl">
                          {getName(active)}
                        </h3>

                        <BadgeCheck className="h-4 w-4 shrink-0 text-emerald-300" />
                      </div>

                      <p className="mt-1 truncate text-sm font-medium text-slate-300">
                        {getMeta(active) ||
                          "Workspace customer"}
                      </p>

                      {active.location ? (
                        <p className="mt-1.5 flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-sky-200">
                          <MapPin className="h-3.5 w-3.5" />
                          {active.location}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <span
                    className={[
                      "hidden shrink-0 rounded-full",
                      "border border-white/10 bg-white/[0.07]",
                      "px-3 py-1.5 text-[10px] font-bold",
                      "text-white/60 backdrop-blur-xl sm:inline-flex",
                    ].join(" ")}
                  >
                    Verified customer
                  </span>
                </div>

                <blockquote
                  className={[
                    "relative mt-8 max-w-4xl",
                    "text-xl font-semibold leading-[1.55]",
                    "tracking-[-0.025em] text-white",
                    "sm:text-2xl sm:leading-[1.5]",
                    "lg:text-[28px]",
                  ].join(" ")}
                >
                  “{getContent(active)}”
                </blockquote>

                <div className="mt-auto flex flex-wrap items-end justify-between gap-5 border-t border-white/10 pt-6">
                  <div>
                    <RatingStars
                      rating={activeRating}
                    />

                    <p className="mt-2 text-xs font-semibold text-white/45">
                      {activeRating.toFixed(1)} customer
                      rating
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <NavigationButton
                      direction="left"
                      onClick={
                        previousTestimonial
                      }
                    />

                    <NavigationButton
                      direction="right"
                      onClick={nextTestimonial}
                    />
                  </div>
                </div>
              </motion.article>
            </AnimatePresence>
          </div>

          {/* Testimonial list */}
          <div
            className={[
              "flex flex-col rounded-[30px]",
              "border border-slate-200/80 bg-white/75",
              "p-4 shadow-[0_18px_55px_rgba(15,23,42,0.055)]",
              "backdrop-blur-xl sm:p-5",
            ].join(" ")}
          >
            <div className="mb-4 flex items-end justify-between gap-4">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-indigo-600">
                  More experiences
                </p>

                <h3 className="mt-1 text-lg font-black tracking-[-0.025em] text-slate-950">
                  Customer feedback
                </h3>
              </div>

              <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[10px] font-bold text-slate-500 shadow-sm">
                {activeIndex + 1} /{" "}
                {testimonials.length}
              </span>
            </div>

            <div className="no-scrollbar max-h-[400px] space-y-2.5 overflow-y-auto pr-1 lg:max-h-[390px]">
              {testimonials.map(
                (testimonial, index) => (
                  <TestimonialSelector
                    key={getTestimonialId(
                      testimonial,
                      index
                    )}
                    testimonial={testimonial}
                    index={index}
                    active={
                      index === activeIndex
                    }
                    onClick={() =>
                      goToTestimonial(index)
                    }
                  />
                )
              )}
            </div>

            <div
              className="mt-auto flex items-center gap-1.5 pt-4"
              aria-label={`Testimonial ${
                activeIndex + 1
              } of ${testimonials.length}`}
            >
              {testimonials.map(
                (testimonial, index) => (
                  <button
                    key={`dot-${getTestimonialId(
                      testimonial,
                      index
                    )}`}
                    type="button"
                    onClick={() =>
                      goToTestimonial(index)
                    }
                    aria-label={`View testimonial from ${getName(
                      testimonial
                    )}`}
                    aria-current={
                      index === activeIndex
                        ? "true"
                        : undefined
                    }
                    className={[
                      "h-1.5 rounded-full transition-all duration-300",
                      index === activeIndex
                        ? "w-7 bg-indigo-600"
                        : "w-1.5 bg-slate-300 hover:bg-slate-400",
                    ].join(" ")}
                  />
                )
              )}
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }

        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </section>
  );
}