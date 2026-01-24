import Link from 'next/link';
import AppImage from '@/components/ui/AppImage';
import Icon from '@/components/ui/AppIcon';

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
  image: "https://images.unsplash.com/photo-1688699871748-484c1b6badfb",
  alt: "Freelancer working on laptop in bright modern co-working space with plants and natural light",
  author: "Neha Kapoor",
  date: "15th January 2026",
  readTime: "5 min read",
  category: "Productivity"
},
{
  id: 2,
  title: "How to Choose the Right Workspace for Your Startup",
  excerpt: "A comprehensive guide to selecting the perfect co-working space that aligns with your startup's culture, budget, and growth plans.",
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_161a5455c-1766757515849.png",
  alt: "Startup team collaborating around conference table in modern office with whiteboard and sticky notes",
  author: "Rohan Desai",
  date: "12th January 2026",
  readTime: "7 min read",
  category: "Business"
},
{
  id: 3,
  title: "The Future of Remote Work in India",
  excerpt: "Explore the evolving landscape of remote work culture in India and how co-working spaces are adapting to meet the changing needs of professionals.",
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_12239383a-1767345597676.png",
  alt: "Diverse group of professionals working remotely in flexible co-working environment with laptops and coffee",
  author: "Aisha Patel",
  date: "8th January 2026",
  readTime: "6 min read",
  category: "Trends"
}];


const BlogPreview = () => {
  return (
    <section className="bg-background px-4 py-16 md:py-20">
      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="mb-8 flex flex-col items-center justify-between gap-4 sm:mb-12 md:flex-row">
          <div>
            <div className="mb-2 inline-flex items-center space-x-2 rounded-full bg-primary/10 px-3 py-1 sm:mb-3 sm:px-4 sm:py-1.5">
              <Icon name="BookOpenIcon" size={14} className="text-primary sm:h-4 sm:w-4" variant="solid" />
              <span className="font-caption text-xs font-medium text-primary sm:text-sm">Blog & Insights</span>
            </div>
            <h2 className="mb-1.5 text-2xl font-bold text-foreground sm:mb-2 sm:text-3xl md:text-4xl">
              Latest from Our Blog
            </h2>
            <p className="font-body text-sm text-muted-foreground sm:text-base md:text-lg">
              Tips, trends, and insights about co-working and productivity
            </p>
          </div>
          <Link
            href="/blog"
            className="flex items-center space-x-1.5 font-body text-sm font-medium text-primary transition-smooth hover:underline sm:space-x-2 sm:text-base">

            <span>View All Articles</span>
            <Icon name="ArrowRightIcon" size={16} className="sm:h-4.5 sm:w-4.5" />
          </Link>
        </div>

        {/* Blog Posts Grid */}
        <div className="grid gap-6 sm:gap-8 md:grid-cols-2 lg:grid-cols-3">
          {mockBlogPosts.map((post) =>
          <article
            key={post.id}
            className="group overflow-hidden rounded-xl bg-card shadow-warm-md transition-smooth hover:shadow-warm-xl">

              {/* Image */}
              <div className="relative h-48 overflow-hidden sm:h-56">
                <AppImage
                src={post.image}
                alt={post.alt}
                className="h-full w-full object-cover transition-smooth group-hover:scale-105" />

                <div className="absolute left-3 top-3 rounded-full bg-secondary px-2.5 py-0.5 sm:left-4 sm:top-4 sm:px-3 sm:py-1">
                  <span className="font-caption text-xs font-medium text-secondary-foreground">
                    {post.category}
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="p-5 sm:p-6">
                <h3 className="mb-2 font-heading text-lg font-semibold leading-tight text-foreground transition-smooth group-hover:text-primary sm:mb-3 sm:text-xl">
                  {post.title}
                </h3>
                <p className="mb-3 line-clamp-3 font-body text-xs text-muted-foreground sm:mb-4 sm:text-sm">
                  {post.excerpt}
                </p>

                {/* Meta Info */}
                <div className="flex items-center justify-between border-t border-border pt-3 sm:pt-4">
                  <div className="flex items-center space-x-2 sm:space-x-3">
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 sm:h-8 sm:w-8">
                      <Icon name="UserIcon" size={14} className="text-primary sm:h-4 sm:w-4" />
                    </div>
                    <div>
                      <div className="font-caption text-xs font-medium text-foreground">
                        {post.author}
                      </div>
                      <div className="font-caption text-xs text-muted-foreground">
                        {post.date}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-1 text-muted-foreground">
                    <Icon name="ClockIcon" size={12} className="sm:h-3.5 sm:w-3.5" />
                    <span className="font-caption text-xs">{post.readTime}</span>
                  </div>
                </div>

                {/* Read More Link */}
                <Link
                href={`/blog/${post.id}`}
                className="mt-3 flex items-center space-x-1.5 font-body text-xs font-medium text-primary transition-smooth group-hover:translate-x-1 sm:mt-4 sm:space-x-2 sm:text-sm">

                  <span>Read More</span>
                  <Icon name="ArrowRightIcon" size={14} className="sm:h-4 sm:w-4" />
                </Link>
              </div>
            </article>
          )}
        </div>

        {/* Newsletter CTA */}
        <div className="mt-8 rounded-xl bg-gradient-to-r from-primary/10 to-secondary/10 p-6 text-center sm:mt-12 sm:p-8 md:p-12">
          <Icon name="EnvelopeIcon" size={40} className="mx-auto mb-3 text-primary sm:mb-4 sm:h-12 sm:w-12" variant="solid" />
          <h3 className="mb-2 font-heading text-xl font-semibold text-foreground sm:mb-3 sm:text-2xl">
            Subscribe to Our Newsletter
          </h3>
          <p className="mx-auto mb-4 max-w-xl font-body text-sm text-muted-foreground sm:mb-6 sm:text-base">
            Get the latest workspace tips, industry insights, and exclusive offers delivered to your inbox
          </p>
          <div className="mx-auto flex max-w-md flex-col gap-2 sm:flex-row sm:gap-3">
            <input
              type="email"
              placeholder="Enter your email address"
              className="flex-1 rounded-lg border border-border bg-background px-3 py-2.5 font-body text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary sm:px-4 sm:py-3" />

            <button className="flex items-center justify-center space-x-1.5 rounded-lg bg-primary px-5 py-2.5 font-body text-sm font-medium text-primary-foreground shadow-warm-md transition-smooth hover:scale-[0.97] hover:shadow-warm-lg focus:outline-none focus:ring-3 focus:ring-ring focus:ring-offset-2 sm:space-x-2 sm:px-6 sm:py-3">
              <span>Subscribe</span>
              <Icon name="PaperAirplaneIcon" size={14} className="sm:h-4 sm:w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>);

};

export default BlogPreview;