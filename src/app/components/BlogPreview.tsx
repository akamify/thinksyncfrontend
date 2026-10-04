"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";
import Link from "next/link";
import {
  motion,
  useReducedMotion,
} from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  CalendarDays,
  Clock3,
  Sparkles,
  UserRound,
} from "lucide-react";
import { getMarketplaceContent } from "@/lib/marketplaceContent";

interface BlogPost {
  _id?: string;
  id?: number | string;
  slug?: string;
  title: string;
  excerpt?: string;
  content?: string;
  image?: {
    url?: string;
    alt?: string;
  };
  imageUrl?: string;
  author?: string;
  publishedAt?: string;
  createdAt?: string;
  readTime?: string;
  category?: string;
}

const FALLBACK_IMAGE =
  "/assets/images/blogimg1.png";

const fallbackBlogPosts: BlogPost[] = [
  {
    id: 1,
    slug: "how-to-choose-coworking-space",
    title:
      "How to choose the right coworking space for your team",
    excerpt:
      "A practical checklist for comparing locations, pricing, fit-out quality, contract terms, and team experience.",
    image: {
      url: "/assets/images/blogimg1.png",
      alt: "Coworking workspace",
    },
    author: "ThinkSync Editorial",
    readTime: "5 min read",
    category: "Workspace Guide",
  },
  {
    id: 2,
    slug: "short-term-vs-long-term-office",
    title:
      "Short-term workspace or long-term office: what should you book?",
    excerpt:
      "Use team size, duration, budget, and operational control to choose the right workspace model.",
    image: {
      url: "/assets/images/blogimg2.png",
      alt: "Meeting room",
    },
    author: "ThinkSync Editorial",
    readTime: "6 min read",
    category: "Planning",
  },
  {
    id: 3,
    slug: "virtual-office-documents",
    title:
      "Virtual office documents: what businesses should check",
    excerpt:
      "A simple guide to GST support, company registration, mail handling, and provider documentation.",
    image: {
      url: "/assets/images/blogimg3.png",
      alt: "Virtual office",
    },
    author: "ThinkSync Editorial",
    readTime: "4 min read",
    category: "Virtual Office",
  },
];

function getPostId(
  post: BlogPost,
  index: number
) {
  return String(
    post._id ||
      post.id ||
      post.slug ||
      `${post.title}-${index}`
  );
}

function getImage(post: BlogPost) {
  return (
    post.image?.url ||
    post.imageUrl ||
    FALLBACK_IMAGE
  );
}

function getDescription(post: BlogPost) {
  return (
    post.excerpt ||
    post.content ||
    "Explore practical workspace insights and guidance."
  );
}

function getBlogHref(post: BlogPost) {
  const identifier =
    post.slug || post._id || post.id;

  if (!identifier) {
    return "/blogs";
  }

  return `/blogs/${identifier}`;
}

function getDate(post: BlogPost) {
  const value =
    post.publishedAt || post.createdAt;

  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function BlogCard({
  post,
  index,
  reduceMotion,
}: {
  post: BlogPost;
  index: number;
  reduceMotion: boolean;
}) {
  const formattedDate = getDate(post);

  const handleImageError = (
    event: React.SyntheticEvent<
      HTMLImageElement,
      Event
    >
  ) => {
    const image = event.currentTarget;

    if (
      image.getAttribute("src") ===
      FALLBACK_IMAGE
    ) {
      return;
    }

    image.onerror = null;
    image.src = FALLBACK_IMAGE;
  };

  return (
    <motion.article
      initial={
        reduceMotion
          ? false
          : {
              opacity: 0,
              y: 18,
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
        amount: 0.15,
      }}
      transition={{
        duration: 0.48,
        delay: Math.min(index * 0.07, 0.18),
        ease: [0.22, 1, 0.36, 1],
      }}
      className="h-full"
    >
      <Link
        href={getBlogHref(post)}
        aria-label={`Read ${post.title}`}
        className={[
          "group relative flex h-full flex-col overflow-hidden",
          "rounded-[26px] border border-slate-200/90",
          "bg-white p-2",
          "shadow-[0_12px_40px_rgba(15,23,42,0.06)]",
          "transition-all duration-500",
          "hover:-translate-y-1.5",
          "hover:border-indigo-200",
          "hover:shadow-[0_24px_60px_rgba(15,23,42,0.12)]",
          "focus:outline-none",
          "focus-visible:ring-4",
          "focus-visible:ring-indigo-100",
        ].join(" ")}
      >
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-indigo-500/[0.025] via-transparent to-sky-400/[0.04] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

        <div
          className={[
            "relative aspect-[16/10] w-full",
            "overflow-hidden rounded-[20px]",
            "bg-slate-100",
          ].join(" ")}
        >
          <img
            src={getImage(post)}
            alt={post.image?.alt || post.title}
            loading="lazy"
            draggable={false}
            onError={handleImageError}
            className={[
              "h-full w-full object-cover",
              "transition-transform duration-700",
              "ease-out group-hover:scale-[1.06]",
            ].join(" ")}
          />

          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-900/5 to-transparent" />

          <div className="absolute inset-0 bg-gradient-to-br from-indigo-950/10 via-transparent to-sky-950/10" />

          <div className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-slate-950/55 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.1em] text-white shadow-lg backdrop-blur-md">
            <BookOpen className="h-3 w-3 text-sky-300" />

            {post.category || "Workspace Insight"}
          </div>

          {post.readTime ? (
            <div className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/90 px-2.5 py-1.5 text-[10px] font-extrabold text-slate-800 shadow-md backdrop-blur-md">
              <Clock3 className="h-3 w-3 text-indigo-600" />
              {post.readTime}
            </div>
          ) : null}

          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 p-4">
            <div className="inline-flex min-w-0 items-center gap-2 rounded-xl border border-white/15 bg-slate-950/40 px-2.5 py-2 text-white backdrop-blur-md">
              <UserRound className="h-3.5 w-3.5 shrink-0 text-sky-300" />

              <span className="truncate text-[10px] font-semibold sm:text-[11px]">
                {post.author || "ThinkSync"}
              </span>
            </div>

            {formattedDate ? (
              <div className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-slate-950/40 px-2.5 py-2 text-[10px] font-semibold text-white backdrop-blur-md sm:text-[11px]">
                <CalendarDays className="h-3.5 w-3.5 text-sky-300" />
                {formattedDate}
              </div>
            ) : null}
          </div>
        </div>

        <div className="relative flex flex-1 flex-col px-3.5 pb-3.5 pt-4 sm:px-4 sm:pb-4">
          <h3
            className={[
              "line-clamp-2 min-h-[52px]",
              "text-lg font-black leading-[1.4]",
              "tracking-[-0.025em] text-slate-950",
              "transition-colors duration-300",
              "group-hover:text-indigo-700",
              "sm:text-xl",
            ].join(" ")}
          >
            {post.title}
          </h3>

          <p className="mt-3 line-clamp-3 min-h-[72px] text-sm leading-6 text-slate-600">
            {getDescription(post)}
          </p>

          <div className="mt-auto border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[13px] font-extrabold text-slate-900 transition-colors duration-300 group-hover:text-indigo-700">
                Read article
              </span>

              <span
                className={[
                  "inline-flex h-9 w-9 shrink-0",
                  "items-center justify-center rounded-xl",
                  "bg-slate-950 text-white shadow-md",
                  "transition-all duration-300",
                  "group-hover:bg-indigo-600",
                  "group-hover:shadow-[0_8px_20px_rgba(79,70,229,0.28)]",
                ].join(" ")}
              >
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}

export default function BlogPreview() {
  const reduceMotion = useReducedMotion();

  const [posts, setPosts] =
    useState<BlogPost[]>(fallbackBlogPosts);

  useEffect(() => {
    let mounted = true;

    getMarketplaceContent("blogs", {
      limit: 3,
    })
      .then(({ items }) => {
        if (!mounted) return;

        if (
          Array.isArray(items) &&
          items.length > 0
        ) {
          setPosts(items.slice(0, 3));
        } else {
          setPosts(fallbackBlogPosts);
        }
      })
      .catch(() => {
        if (mounted) {
          setPosts(fallbackBlogPosts);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  const visiblePosts = useMemo(() => {
    return posts
      .filter(
        (post) =>
          Boolean(post && post.title)
      )
      .slice(0, 3);
  }, [posts]);

  if (!visiblePosts.length) {
    return null;
  }

  return (
    <section
      id="workspace-insights"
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
          className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between"
        >
          <div className="max-w-3xl">
            <div
              className={[
                "inline-flex items-center gap-2",
                "rounded-full border border-indigo-100",
                "bg-indigo-50 px-3 py-1.5",
                "text-[10px] font-extrabold",
                "uppercase tracking-[0.16em]",
                "text-indigo-700 shadow-sm",
                "sm:text-[11px]",
              ].join(" ")}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Workspace insights
            </div>

            <h2
              className={[
                "mt-4 max-w-3xl text-2xl font-black",
                "leading-tight tracking-[-0.04em]",
                "text-slate-950 sm:text-3xl",
                "lg:text-[42px] lg:leading-[1.14]",
              ].join(" ")}
            >
              Practical workspace guides for smarter
              business decisions
            </h2>

            <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
              Explore useful guides on coworking spaces,
              office leasing, virtual offices, and workspace
              planning.
            </p>
          </div>

          <Link
            href="/blogs"
            className={[
              "group inline-flex min-h-[48px] w-fit",
              "shrink-0 items-center justify-center gap-2",
              "rounded-2xl border border-slate-200",
              "bg-white px-5 text-sm font-extrabold",
              "text-slate-700",
              "shadow-[0_8px_22px_rgba(15,23,42,0.05)]",
              "transition-all duration-300",
              "hover:-translate-y-0.5",
              "hover:border-indigo-200",
              "hover:bg-indigo-50",
              "hover:text-indigo-700",
              "focus:outline-none",
              "focus-visible:ring-4",
              "focus-visible:ring-indigo-100",
            ].join(" ")}
          >
            View all blogs

            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>
        </motion.div>

        <div className="mt-9 grid items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3">
          {visiblePosts.map((post, index) => (
            <BlogCard
              key={getPostId(post, index)}
              post={post}
              index={index}
              reduceMotion={Boolean(reduceMotion)}
            />
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs font-semibold text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <BadgeCheck className="h-4 w-4 text-emerald-600" />
            Practical workspace guidance
          </span>

          <span className="hidden h-1 w-1 rounded-full bg-slate-300 sm:block" />

          <span>
            Updated marketplace insights
          </span>
        </div>
      </div>
    </section>
  );
}