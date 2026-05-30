"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import Icon from "@/components/ui/AppIcon";
import { getMarketplaceContent } from "@/lib/marketplaceContent";

interface BlogPost {
  _id?: string;
  id?: number;
  slug?: string;
  title: string;
  excerpt?: string;
  content?: string;
  image?: { url?: string; alt?: string };
  imageUrl?: string;
  author?: string;
  publishedAt?: string;
  createdAt?: string;
  readTime?: string;
  category?: string;
}

const fallbackBlogPosts: BlogPost[] = [
  {
    id: 1,
    slug: "how-to-choose-coworking-space",
    title: "How to choose the right coworking space for your team",
    excerpt: "A practical checklist for comparing locations, pricing, fit-out quality, contract terms, and team experience.",
    image: { url: "/assets/images/blogimg1.png", alt: "Coworking workspace" },
    author: "ThinkSync Editorial",
    readTime: "5 min read",
    category: "Workspace Guide",
  },
  {
    id: 2,
    slug: "short-term-vs-long-term-office",
    title: "Short-term workspace or long-term office: what should you book?",
    excerpt: "Use team size, duration, budget, and operational control to choose the right workspace model.",
    image: { url: "/assets/images/blogimg2.png", alt: "Meeting room" },
    author: "ThinkSync Editorial",
    readTime: "6 min read",
    category: "Planning",
  },
  {
    id: 3,
    slug: "virtual-office-documents",
    title: "Virtual office documents: what businesses should check",
    excerpt: "A simple guide to GST support, company registration, mail handling, and provider documentation.",
    image: { url: "/assets/images/blogimg3.png", alt: "Virtual office" },
    author: "ThinkSync Editorial",
    readTime: "4 min read",
    category: "Virtual Office",
  },
];

function getImage(post: BlogPost) {
  return post.image?.url || post.imageUrl || "/assets/images/blogimg1.png";
}

function getDate(post: BlogPost) {
  const value = post.publishedAt || post.createdAt;
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function BlogPreview() {
  const [posts, setPosts] = useState<BlogPost[]>(fallbackBlogPosts);

  useEffect(() => {
    let mounted = true;

    getMarketplaceContent("blogs", { limit: 3 })
      .then(({ items }) => {
        if (mounted && items?.length) setPosts(items);
      })
      .catch(() => {
        if (mounted) setPosts(fallbackBlogPosts);
      });

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <section className="bg-slate-50 px-4 py-14 sm:py-20">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl">
            <p className="text-xs font-black uppercase tracking-[0.22em] text-indigo-700">
              Insights
            </p>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
              Workspace guides for smarter decisions.
            </h2>
          </div>
          <Link
            href="/blogs"
            className="inline-flex w-fit items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 transition hover:border-indigo-200 hover:text-indigo-700"
          >
            View blogs
            <Icon name="ArrowRightIcon" size={16} />
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {posts.map((post, index) => (
            <motion.article
              key={post._id || post.id || post.slug}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: index * 0.05 }}
              className="overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-sm"
            >
              <Link href={`/blogs/${post.slug || post._id || post.id}`} className="group block">
                <div className="h-56 overflow-hidden bg-slate-200">
                  <img
                    src={getImage(post)}
                    alt={post.image?.alt || post.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                </div>
                <div className="p-5">
                  <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-slate-400">
                    {post.category ? <span>{post.category}</span> : null}
                    {post.readTime ? <span>{post.readTime}</span> : null}
                  </div>
                  <h3 className="line-clamp-2 text-xl font-black leading-tight text-slate-950 transition group-hover:text-indigo-700">
                    {post.title}
                  </h3>
                  <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">
                    {post.excerpt || post.content}
                  </p>
                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-sm text-slate-500">
                    <span>{post.author || "ThinkSync"}</span>
                    <span>{getDate(post)}</span>
                  </div>
                </div>
              </Link>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
