'use client';

import Link from 'next/link';
import { motion, Variants } from 'framer-motion';
import Icon from '@/components/ui/AppIcon';

// Explicitly define the interface for props if needed, 
// though BlogPost is already well-defined.
interface BlogPost {
  id: number;
  title: string;
  excerpt: string;
  image: string;
  alt: string;
  author: string;
  date: string;
  readTime: string;
  category: string;
}

const mockBlogPosts: BlogPost[] = [
  {
    id: 1,
    title: "10 Benefits of Co-working Spaces for Freelancers",
    excerpt: "Discover how co-working spaces can boost your productivity, expand your network, and provide the perfect work-life balance for independent professionals.",
    image: "/assets/images/blogimg1.png",
    alt: "Freelancer working on laptop",
    author: "Neha Kapoor",
    date: "15 Jan 2026",
    readTime: "5 min read",
    category: "Productivity"
  },
  {
    id: 2,
    title: "How to Choose the Right Workspace for Your Startup",
    excerpt: "A comprehensive guide to selecting the perfect co-working space that aligns with your startup's culture, budget, and growth plans.",
    image: "/assets/images/blogimg2.png",
    alt: "Startup team collaborating",
    author: "Rohan Desai",
    date: "12 Jan 2026",
    readTime: "7 min read",
    category: "Business"
  },
  {
    id: 3,
    title: "The Future of Remote Work in India",
    excerpt: "Explore the evolving landscape of remote work culture in India and how co-working spaces are adapting to meet the changing needs of professionals.",
    image: "/assets/images/blogimg3.png",
    alt: "Professionals working remotely",
    author: "Aisha Patel",
    date: "08 Jan 2026",
    readTime: "6 min read",
    category: "Trends"
  }
];

// Properly typed Animation Variants
const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.2 }
  }
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: { 
    opacity: 1, 
    y: 0, 
    transition: { type: 'spring', stiffness: 100, damping: 15 } 
  }
};

const BlogPreview = () => {
  return (
    <section className="relative overflow-hidden bg-white py-20 dark:bg-slate-950 sm:py-28">
      {/* Decorative Blur Background */}
      <div className="absolute -top-24 right-0 -z-10 h-64 w-64 bg-primary/10 blur-[100px]" />
      
      <div className="mx-auto max-w-7xl px-4">
        {/* Section Header */}
        <div className="mb-12 flex flex-col items-end justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-xl text-left">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="mb-4 inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-1 dark:bg-slate-900"
            >
              <Icon name="BookOpenIcon" size={14} className="text-primary" variant="solid" />
              <span className="text-xs font-bold uppercase tracking-widest text-slate-600 dark:text-slate-400">Insights</span>
            </motion.div>
            <h2 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white sm:text-5xl">
              From the <span className="text-primary">ThinkSync</span> Journal.
            </h2>
          </div>
          
          <Link href="/blog" className="group flex items-center gap-2 font-bold text-primary transition-all">
            <span className="border-b-2 border-transparent group-hover:border-primary">View All Stories</span>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 group-hover:bg-primary group-hover:text-white">
              <Icon name="ArrowRightIcon" size={18} />
            </div>
          </Link>
        </div>

        {/* Blog Posts Grid */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid gap-8 md:grid-cols-2 lg:grid-cols-3"
        >
          {mockBlogPosts.map((post) => (
            <motion.article
              key={post.id}
              variants={cardVariants}
              whileHover={{ y: -10 }}
              className="group flex flex-col overflow-hidden rounded-[2rem] bg-slate-50 shadow-sm ring-1 ring-slate-100 transition-all hover:shadow-sm dark:bg-slate-900 dark:ring-slate-800"
            >
              {/* Image Container */}
              <div className="relative h-64 w-full overflow-hidden">
                <motion.img
                  whileHover={{ scale: 1 }}
                  transition={{ duration: 0.6 }}
                  src={post.image}
                  alt={post.alt}
                  className="h-full w-full object-cover brightness-100"
                />
                <div className="absolute top-4 left-4">
                  <span className="rounded-full bg-white/90 px-4 py-1 text-[10px] font-black uppercase tracking-widest text-slate-900 backdrop-blur-md dark:bg-slate-800/90 dark:text-white">
                    {post.category}
                  </span>
                </div>
              </div>

              {/* Card Body */}
              <div className="flex flex-1 flex-col p-8">
                <div className="mb-4 flex items-center gap-3 text-xs font-bold text-slate-400">
                  <div className="flex items-center gap-1">
                    <Icon name="CalendarIcon" size={14} />
                    {post.date}
                  </div>
                  <span className="h-1 w-1 rounded-full bg-slate-300" />
                  <div className="flex items-center gap-1">
                    <Icon name="ClockIcon" size={14} />
                    {post.readTime}
                  </div>
                </div>

                <h3 className="mb-4 text-2xl font-bold leading-tight text-slate-900 transition-colors group-hover:text-primary dark:text-white">
                  <Link href={`/blog/${post.id}`}>{post.title}</Link>
                </h3>
                
                <p className="mb-8 line-clamp-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                  {post.excerpt}
                </p>

                <div className="mt-auto flex items-center justify-between border-t border-slate-200/50 pt-6 dark:border-slate-800">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 overflow-hidden rounded-full ring-2 ring-primary/20">
                      <img 
                        src={`https://ui-avatars.com/api/?name=${encodeURIComponent(post.author)}&background=random`} 
                        alt={post.author} 
                      />
                    </div>
                    <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{post.author}</span>
                  </div>
                  
                  <Link 
                    href={`/blog/${post.id}`} 
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-900 shadow-sm ring-1 ring-slate-100 group-hover:bg-primary group-hover:text-white dark:bg-slate-800 dark:text-white transition-colors"
                  >
                    <Icon name="ArrowUpRightIcon" size={18} />
                  </Link>
                </div>
              </div>
            </motion.article>
          ))}
        </motion.div>

        {/* Slick Newsletter CTA */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative mt-20 overflow-hidden rounded-[3rem] bg-slate-900 p-1 md:mt-32"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-primary/30 to-purple-500/30 opacity-50" />
          <div className="relative flex flex-col items-center gap-8 rounded-[2.8rem] bg-slate-900 px-8 py-12 text-center md:px-20 md:py-20">
            <div className="max-w-2xl">
              <h3 className="text-3xl font-black text-white sm:text-4xl">
                Stay ahead of the curve.
              </h3>
              <p className="mt-4 text-slate-400">
                Fresh workspace tips, productivity hacks, and exclusive early access to new ThinkSync locations—straight to your inbox.
              </p>
            </div>
            
            <form onSubmit={(e) => e.preventDefault()} className="flex w-full max-w-md flex-col gap-3 sm:flex-row">
              <input
                type="email"
                required
                placeholder="Work email address"
                className="w-full rounded-2xl border-none bg-slate-800 px-6 py-4 text-white placeholder:text-slate-500 focus:ring-2 focus:ring-primary outline-none"
              />
              <button 
                type="submit"
                className="whitespace-nowrap rounded-2xl bg-primary px-8 py-4 font-bold text-white transition-all hover:scale-105 active:scale-95 shadow-xl shadow-primary/20"
              >
                Join Now
              </button>
            </form>
            
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
              No Spam. Just high-value content.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default BlogPreview;