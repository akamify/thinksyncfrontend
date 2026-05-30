"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { getMarketplaceContent } from "@/lib/marketplaceContent";
import { fallbackBlogs } from "./blogFallback";

function getImage(post) {
  return post?.image?.url || post?.imageUrl || "/assets/images/blogimg1.png";
}

function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function BlogsClient() {
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [usingFallback, setUsingFallback] = useState(false);
  const sentinelRef = useRef(null);

  const loadPage = async (nextPage) => {
    if (loading || (!hasMore && nextPage !== 1)) return;
    setLoading(true);

    try {
      const { items, meta } = await getMarketplaceContent("blogs", {
        page: nextPage,
        limit: 10,
      });

      setUsingFallback(false);
      setPosts((current) => (nextPage === 1 ? items : [...current, ...items]));
      setHasMore(Boolean(meta?.hasMore));
      setPage(nextPage);
    } catch {
      if (nextPage === 1) {
        setUsingFallback(true);
        setPosts(fallbackBlogs);
      }
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPage(1);
  }, []);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasMore || usingFallback) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !loading) {
          loadPage(page + 1);
        }
      },
      { rootMargin: "400px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, loading, page, usingFallback]);

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {posts.map((post) => (
        <article
          key={post._id || post.id || post.slug}
          className="overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-sm"
        >
          <Link href={`/blogs/${post.slug || post._id || post.id}`} className="group block h-full">
            <div className="h-56 overflow-hidden bg-slate-200">
              <img
                src={getImage(post)}
                alt={post.image?.alt || post.title}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                loading="lazy"
              />
            </div>
            <div className="p-5">
              <p className="text-xs font-black uppercase tracking-[0.18em] text-indigo-700">
                {post.category || "Workspace"}
              </p>
              <h2 className="mt-3 line-clamp-2 text-xl font-black leading-tight text-slate-950 group-hover:text-indigo-700">
                {post.title}
              </h2>
              <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">
                {post.excerpt || post.content}
              </p>
              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-sm text-slate-500">
                <span>{post.author || "ThinkSync"}</span>
                <span>{post.readTime || formatDate(post.publishedAt || post.createdAt)}</span>
              </div>
            </div>
          </Link>
        </article>
      ))}

      <div ref={sentinelRef} className="col-span-full flex justify-center py-8">
        {loading ? (
          <span className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-600">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading blogs
          </span>
        ) : null}
      </div>
    </div>
  );
}
