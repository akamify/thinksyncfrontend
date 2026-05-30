import Link from "next/link";
import Header from "@/components/common/Header";
import Footer from "@/app/components/Footer";
import { getMarketplaceContentItem } from "@/lib/marketplaceContent";
import { getFallbackBlog } from "../blogFallback";

function getImage(post) {
  return post?.image?.url || post?.imageUrl || "/assets/images/blogimg1.png";
}

async function getPost(slug) {
  try {
    return await getMarketplaceContentItem("blogs", slug);
  } catch {
    return getFallbackBlog(slug);
  }
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getPost(slug);

  return {
    title: post?.seo?.title || post?.title || "ThinkSync Blog",
    description:
      post?.seo?.description ||
      post?.excerpt ||
      "Coworking and office marketplace guide from ThinkSync.",
  };
}

export default async function BlogDetailsPage({ params }) {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <main className="mx-auto max-w-3xl px-4 py-20 text-center">
          <h1 className="text-3xl font-black text-slate-950">Blog not found</h1>
          <Link href="/blogs" className="mt-6 inline-flex rounded-2xl bg-slate-950 px-5 py-3 text-sm font-bold text-white">
            Back to blogs
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <main>
        <article className="mx-auto max-w-4xl px-4 pb-20 pt-10">
          <Link href="/blogs" className="text-sm font-bold text-indigo-700">
            Back to blogs
          </Link>
          <p className="mt-8 text-xs font-black uppercase tracking-[0.22em] text-indigo-700">
            {post.category || "Workspace guide"}
          </p>
          <h1 className="mt-3 text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">
            {post.title}
          </h1>
          <p className="mt-4 text-lg leading-8 text-slate-600">
            {post.excerpt}
          </p>
          <div className="mt-6 flex flex-wrap gap-4 text-sm font-semibold text-slate-500">
            <span>{post.author || "ThinkSync"}</span>
            {post.readTime ? <span>{post.readTime}</span> : null}
          </div>

          <div className="mt-8 overflow-hidden rounded-[28px] border border-slate-200 bg-slate-100">
            <img src={getImage(post)} alt={post.image?.alt || post.title} className="h-[420px] w-full object-cover" />
          </div>

          <div className="prose prose-slate mt-10 max-w-none">
            {String(post.content || "")
              .split("\n")
              .filter(Boolean)
              .map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
}
