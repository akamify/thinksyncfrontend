"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  motion,
  useReducedMotion,
} from "framer-motion";
import {
  BadgeCheck,
  Handshake,
  Sparkles,
  Users,
} from "lucide-react";
import { getMarketplaceContent } from "@/lib/marketplaceContent";

interface Partner {
  _id?: string;
  id?: number | string;
  title?: string;
  partnerName?: string;
  logo?: {
    url?: string;
    alt?: string;
  };
  logoUrl?: string;
  excerpt?: string;
}

const FALLBACK_LOGO = "/thinkSyncLogo.png";

const fallbackPartners: Partner[] = [
  {
    id: 1,
    partnerName: "Enterprise Teams",
    logo: {
      url: "/ourpartner/image1.png",
      alt: "Enterprise Teams",
    },
  },
  {
    id: 2,
    partnerName: "Startup Networks",
    logo: {
      url: "/ourpartner/image2.png",
      alt: "Startup Networks",
    },
  },
  {
    id: 3,
    partnerName: "Founder Communities",
    logo: {
      url: "/ourpartner/image3.png",
      alt: "Founder Communities",
    },
  },
  {
    id: 4,
    partnerName: "Managed Office Providers",
    logo: {
      url: "/ourpartner/image4.png",
      alt: "Managed Office Providers",
    },
  },
  {
    id: 5,
    partnerName: "Business Services",
    logo: {
      url: "/ourpartner/image5.png",
      alt: "Business Services",
    },
  },
  {
    id: 6,
    partnerName: "Space Operators",
    logo: {
      url: "/ourpartner/image6.png",
      alt: "Space Operators",
    },
  },
];

function getPartnerId(
  partner: Partner,
  index: number
) {
  return String(
    partner._id ||
      partner.id ||
      partner.partnerName ||
      partner.title ||
      `partner-${index}`
  );
}

function getLogo(partner: Partner) {
  return (
    partner.logo?.url ||
    partner.logoUrl ||
    FALLBACK_LOGO
  );
}

function getName(partner: Partner) {
  return (
    partner.partnerName ||
    partner.title ||
    "ThinkSync partner"
  );
}

function PartnerCard({
  partner,
  index,
}: {
  partner: Partner;
  index: number;
}) {
  const name = getName(partner);

  const handleImageError = (
    event: React.SyntheticEvent<
      HTMLImageElement,
      Event
    >
  ) => {
    const image = event.currentTarget;

    if (
      image.getAttribute("src") === FALLBACK_LOGO
    ) {
      return;
    }

    image.onerror = null;
    image.src = FALLBACK_LOGO;
  };

  return (
    <div
      className={[
        "group relative flex h-[108px] w-[190px]",
        "shrink-0 items-center justify-center",
        "overflow-hidden rounded-[22px]",
        "border border-slate-200/90 bg-white",
        "px-5 py-4",
        "shadow-[0_10px_30px_rgba(15,23,42,0.055)]",
        "transition-all duration-300",
        "hover:-translate-y-1 hover:border-indigo-200",
        "hover:shadow-[0_18px_42px_rgba(15,23,42,0.11)]",
        "sm:h-[118px] sm:w-[215px]",
      ].join(" ")}
    >
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-indigo-500/[0.025] via-transparent to-sky-400/[0.04] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      <div className="pointer-events-none absolute -right-10 -top-10 h-24 w-24 rounded-full bg-indigo-100/70 opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100" />

      <div className="relative flex h-full w-full items-center justify-center">
        <img
          src={getLogo(partner)}
          alt={partner.logo?.alt || name}
          loading={index < 6 ? "eager" : "lazy"}
          draggable={false}
          onError={handleImageError}
          className={[
            "max-h-[58px] max-w-[150px]",
            "object-contain",
            "transition-all duration-300",
            "group-hover:scale-[1.04]",
            "sm:max-h-[66px] sm:max-w-[170px]",
          ].join(" ")}
        />
      </div>
    </div>
  );
}

export default function PartnersCarousel() {
  const reduceMotion = useReducedMotion();

  const [partners, setPartners] =
    useState<Partner[]>(fallbackPartners);

  const [paused, setPaused] = useState(false);
  const [pageVisible, setPageVisible] =
    useState(true);

  useEffect(() => {
    let mounted = true;

    getMarketplaceContent("partners", {
      limit: 16,
    })
      .then(({ items }) => {
        if (!mounted) return;

        if (
          Array.isArray(items) &&
          items.length > 0
        ) {
          setPartners(items);
        } else {
          setPartners(fallbackPartners);
        }
      })
      .catch(() => {
        if (mounted) {
          setPartners(fallbackPartners);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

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

  const cleanPartners = useMemo(() => {
    return partners.filter((partner) => {
      return Boolean(
        partner &&
          (
            partner.partnerName ||
            partner.title ||
            partner.logo?.url ||
            partner.logoUrl
          )
      );
    });
  }, [partners]);

  const marqueePartners = useMemo(() => {
    if (cleanPartners.length >= 6) {
      return cleanPartners;
    }

    const repeats = Math.ceil(
      6 / Math.max(cleanPartners.length, 1)
    );

    return Array.from(
      { length: repeats },
      () => cleanPartners
    ).flat();
  }, [cleanPartners]);

  const shouldAnimate =
    !reduceMotion &&
    !paused &&
    pageVisible &&
    marqueePartners.length > 1;

  if (!cleanPartners.length) {
    return null;
  }

  return (
    <section
      id="partner-network"
      className={[
        "relative isolate w-full overflow-hidden",
        "bg-gradient-to-b from-white via-slate-50/80 to-white",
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
              <Handshake className="h-3.5 w-3.5" />
              Partner network
            </div>

            <h2
              className={[
                "mt-4 max-w-3xl text-2xl font-black",
                "leading-tight tracking-[-0.04em] text-slate-950",
                "sm:text-3xl lg:text-[42px]",
                "lg:leading-[1.14]",
              ].join(" ")}
            >
              Trusted by workspace operators and
              growing business teams
            </h2>

            <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
              A trusted ecosystem of workspace
              operators, service providers, business
              teams and professional communities.
            </p>
          </div>

          <div className="hidden shrink-0 items-center gap-3 xl:flex">
            

            <div className="rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-emerald-600">
                Marketplace trust
              </p>

              <p className="mt-1 flex items-center gap-1.5 text-sm font-extrabold text-emerald-800">
                <BadgeCheck className="h-4 w-4" />
                Verified ecosystem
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
          className={[
            "relative mt-9 overflow-hidden rounded-[28px]",
            "border border-slate-200/80 bg-white/70",
            "py-5 shadow-[0_18px_55px_rgba(15,23,42,0.055)]",
            "backdrop-blur-xl sm:py-6",
          ].join(" ")}
        >
          <div className="pointer-events-none absolute inset-y-0 left-0 z-20 w-16 bg-gradient-to-r from-white via-white/85 to-transparent sm:w-28" />

          <div className="pointer-events-none absolute inset-y-0 right-0 z-20 w-16 bg-gradient-to-l from-white via-white/85 to-transparent sm:w-28" />

          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-200 to-transparent" />

          <div
            className={[
              "inline-flex w-max items-center gap-4",
              "px-4 will-change-transform sm:gap-5",
              shouldAnimate
                ? "partner-marquee"
                : "",
            ].join(" ")}
          >
            <div
              aria-label="Marketplace partners"
              className="flex shrink-0 items-center gap-4 sm:gap-5"
            >
              {marqueePartners.map(
                (partner, index) => (
                  <PartnerCard
                    key={`first-${getPartnerId(
                      partner,
                      index
                    )}`}
                    partner={partner}
                    index={index}
                  />
                )
              )}
            </div>

            <div
              aria-hidden="true"
              className="flex shrink-0 items-center gap-4 sm:gap-5"
            >
              {marqueePartners.map(
                (partner, index) => (
                  <PartnerCard
                    key={`second-${getPartnerId(
                      partner,
                      index
                    )}`}
                    partner={partner}
                    index={
                      index +
                      marqueePartners.length
                    }
                  />
                )
              )}
            </div>
          </div>
        </div>

       
      </div>

      <style jsx>{`
        .partner-marquee {
          animation: partner-marquee-scroll 32s
            linear infinite;
        }

        @keyframes partner-marquee-scroll {
          from {
            transform: translate3d(0, 0, 0);
          }

          to {
            transform: translate3d(
              calc(-50% - 0.5rem),
              0,
              0
            );
          }
        }

        @media (min-width: 640px) {
          @keyframes partner-marquee-scroll {
            from {
              transform: translate3d(0, 0, 0);
            }

            to {
              transform: translate3d(
                calc(-50% - 0.625rem),
                0,
                0
              );
            }
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .partner-marquee {
            animation: none;
          }
        }
      `}</style>
    </section>
  );
}