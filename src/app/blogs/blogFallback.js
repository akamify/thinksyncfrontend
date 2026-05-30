export const fallbackBlogs = [
  {
    id: 1,
    slug: "how-to-choose-coworking-space",
    title: "How to choose the right coworking space for your team",
    excerpt:
      "A practical checklist for comparing locations, pricing, fit-out quality, contract terms, and team experience.",
    content:
      "Choosing a coworking space is easier when you compare the right signals: location access, commute patterns, contract flexibility, fit-out quality, meeting room availability, support response, and total monthly cost. Shortlist three to five options, visit at peak working hours, and ask for a clear commercial summary before making the final call.",
    image: { url: "/assets/images/blogimg1.png", alt: "Coworking workspace" },
    author: "ThinkSync Editorial",
    category: "Workspace Guide",
    readTime: "5 min read",
  },
  {
    id: 2,
    slug: "short-term-vs-long-term-office",
    title: "Short-term workspace or long-term office: what should you book?",
    excerpt:
      "Use team size, duration, budget, and operational control to choose the right workspace model.",
    content:
      "Short-term workspaces suit distributed teams, projects, interviews, training, and temporary city presence. Long-term offices work better when your team needs branding, predictable seating, storage, private access, and operational control. The right choice depends on duration, headcount, lock-in comfort, and whether you want the platform or your own team to handle day-to-day coordination.",
    image: { url: "/assets/images/blogimg2.png", alt: "Meeting room" },
    author: "ThinkSync Editorial",
    category: "Planning",
    readTime: "6 min read",
  },
  {
    id: 3,
    slug: "virtual-office-documents",
    title: "Virtual office documents: what businesses should check",
    excerpt:
      "A simple guide to GST support, company registration, mail handling, and provider documentation.",
    content:
      "A virtual office should include clear documentation, location proof, agreement terms, mail handling rules, renewal costs, and support commitments. For GST or company registration, confirm that the provider can share the required documents before payment.",
    image: { url: "/assets/images/blogimg3.png", alt: "Virtual office" },
    author: "ThinkSync Editorial",
    category: "Virtual Office",
    readTime: "4 min read",
  },
];

export function getFallbackBlog(slug) {
  return fallbackBlogs.find((post) => post.slug === slug) || null;
}
