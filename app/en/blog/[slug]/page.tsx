import type { Metadata } from "next";
import NavbarEN from "@/components/NavbarEN";
import WhatsAppButton from "@/components/WhatsAppButton";
import Footer from "@/components/sections/en/Footer";
import BlogShareButton from "@/components/BlogShareButton";
import BlogViewCounter from "@/components/BlogViewCounter";
import { ArrowLeft, Clock, Calendar, Tag } from "lucide-react";
import AnimatedSection from "@/components/AnimatedSection";
import Image from "next/image";
import Link from "next/link";
import { getBlogPostBySlug, getAllBlogSlugs, getRelatedBlogPosts } from "@/data/blogs";
import Markdown from "markdown-to-jsx";
import { blogDateToISO } from "@/lib/blog-date";
import { WHATSAPP_NUMBER } from "@/lib/utils";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = getAllBlogSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);

  if (!post) {
    return {
      title: "Article Not Found",
      description: "Sorry, the article you are looking for is not available.",
    };
  }

  const postUrl = `https://www.kreativlabs.id/en/blog/${post.slug}`;

  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `https://www.kreativlabs.id/blog/${post.slug}` },
    keywords: post.tags,
    authors: [{ name: post.author, url: "https://www.kreativlabs.id/en" }],
    openGraph: {
      title: post.title,
      description: post.excerpt,
      url: postUrl,
      siteName: "KreativLabs.id",
      type: "article",
      locale: "en_US",
      publishedTime: blogDateToISO(post.date),
      authors: [post.author],
      tags: post.tags,
      images: [
        {
          url: post.image,
          secureUrl: post.image,
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images: [post.image],
      creator: "@kreativlabsid",
    },
  };
}

export default async function BlogPostPageEN({ params }: Props) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);

  if (!post) {
    return (
      <main className="min-h-screen bg-background overflow-x-hidden w-full">
        <NavbarEN />
        <div className="container mx-auto px-4 sm:px-6 py-32 text-center max-w-md">
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-3">Article Not Found</h1>
          <p className="text-foreground/70 text-sm mb-6">
            Sorry, the article you are looking for is not available.
          </p>
          <Link
            href="/en/blog"
            className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-primary text-primary-foreground text-xs sm:text-sm font-semibold hover:bg-primary/90 transition-colors"
          >
            Back to Blog
          </Link>
        </div>
        <Footer />
      </main>
    );
  }

  const publishedIso = blogDateToISO(post.date);
  const wordCount = post.content.trim().split(/\s+/).filter(Boolean).length;
  const relatedPosts = getRelatedBlogPosts(post.slug, 3);

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `https://www.kreativlabs.id/en/blog/${post.slug}`,
    },
    image: new URL(post.image, "https://www.kreativlabs.id").href,
    datePublished: publishedIso,
    dateModified: publishedIso,
    inLanguage: "id-ID",
    articleSection: post.category,
    keywords: post.tags.join(", "),
    wordCount,
    author: { "@type": "Organization", name: post.author, url: "https://www.kreativlabs.id/en" },
    publisher: { "@id": "https://www.kreativlabs.id/#organization" },
    isPartOf: { "@id": "https://www.kreativlabs.id/#website" },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://www.kreativlabs.id/en" },
      {
        "@type": "ListItem",
        position: 2,
        name: "Blog",
        item: "https://www.kreativlabs.id/en/blog",
      },
      {
        "@type": "ListItem",
        position: 3,
        name: post.title,
        item: `https://www.kreativlabs.id/en/blog/${post.slug}`,
      },
    ],
  };

  return (
    <main className="min-h-screen bg-background overflow-x-hidden w-full">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema).replace(/</g, "\\u003c") }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbSchema).replace(/</g, "\\u003c"),
        }}
      />
      <NavbarEN />

      {/* Header Section */}
      <section className="relative pt-28 pb-6 bg-background">
        <div className="container mx-auto px-4 sm:px-6 max-w-4xl relative z-10">
          <AnimatedSection animation="fade-up">
            {/* Back link */}
            <Link
              href="/en/blog"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-foreground/60 hover:text-primary transition-colors mb-6 group"
            >
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
              <span>Back to All Articles</span>
            </Link>

            {/* Category */}
            <span className="text-xs font-semibold text-primary uppercase tracking-widest block mb-2.5">
              {post.category}
            </span>

            {/* Title */}
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-foreground tracking-tight leading-[1.2] mb-5">
              {post.title}
            </h1>

            {/* Meta Row */}
            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-foreground/60 pb-6 border-b border-border/70">
              <span className="font-semibold text-foreground">{post.author}</span>
              <span className="text-foreground/30">•</span>
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                {post.date}
              </span>
              <span className="text-foreground/30">•</span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                {post.readTime} read
              </span>
              <span className="text-foreground/30">•</span>
              <BlogViewCounter slug={post.slug} locale="en" />
            </div>

            {/* Cover Image */}
            <div className="relative w-full aspect-video sm:aspect-21/9 rounded-2xl overflow-hidden border border-border/80 bg-secondary shadow-md my-8">
              <Image
                src={post.image}
                alt={post.title}
                fill
                className="object-cover"
                priority
                sizes="(max-width: 1200px) 100vw, 1000px"
              />
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* Article Content */}
      <section className="py-4 pb-20 bg-background">
        <div className="container mx-auto px-4 sm:px-6 max-w-4xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
            {/* Main Article Body */}
            <div className="lg:col-span-8">
              <AnimatedSection animation="fade-up">
                <article className="prose dark:prose-invert max-w-none text-foreground/85 leading-relaxed">
                  {post.content ? (
                    <Markdown
                      options={{
                        wrapper: "div",
                        forceBlock: true,
                        // Security: disable raw HTML parsing from blog content (stored-XSS defense).
                        disableParsingRawHTML: true,
                        overrides: {
                          h1: {
                            component: ({ children }) => (
                              <h2 className="text-xl sm:text-2xl font-bold text-foreground mt-8 mb-4 tracking-tight">
                                {children}
                              </h2>
                            ),
                          },
                          h2: {
                            component: ({ children }) => (
                              <h2 className="text-xl sm:text-2xl font-bold text-foreground mt-8 mb-4 tracking-tight">
                                {children}
                              </h2>
                            ),
                          },
                          h3: {
                            component: ({ children }) => (
                              <h3 className="text-lg sm:text-xl font-bold text-foreground mt-6 mb-3 tracking-tight">
                                {children}
                              </h3>
                            ),
                          },
                          p: {
                            component: ({ children }) => (
                              <p className="text-sm sm:text-base text-foreground/80 leading-relaxed mb-4">
                                {children}
                              </p>
                            ),
                          },
                          ul: {
                            component: ({ children }) => (
                              <ul className="list-disc pl-5 text-sm sm:text-base text-foreground/80 mb-4 space-y-2">
                                {children}
                              </ul>
                            ),
                          },
                          ol: {
                            component: ({ children }) => (
                              <ol className="list-decimal pl-5 text-sm sm:text-base text-foreground/80 mb-4 space-y-2">
                                {children}
                              </ol>
                            ),
                          },
                          li: {
                            component: ({ children }) => (
                              <li className="leading-relaxed">{children}</li>
                            ),
                          },
                          strong: {
                            component: ({ children }) => (
                              <strong className="text-foreground font-bold">{children}</strong>
                            ),
                          },
                          a: {
                            component: ({ children, href }) => {
                              // Only allow safe schemes; block javascript:, data:, vbscript:, etc.
                              const safeHref =
                                typeof href === "string" &&
                                /^(https?:|mailto:|tel:|#|\/)/i.test(href.trim())
                                  ? href.trim()
                                  : undefined;
                              return (
                                <a
                                  href={safeHref}
                                  rel="noopener noreferrer"
                                  target="_blank"
                                  className="text-primary underline hover:text-primary/80 transition-colors"
                                >
                                  {children}
                                </a>
                              );
                            },
                          },
                          hr: { component: () => <hr className="border-border/60 my-6" /> },
                          code: {
                            component: ({ children }) => (
                              <code className="bg-secondary px-2 py-0.5 rounded text-xs font-mono text-foreground/90">
                                {children}
                              </code>
                            ),
                          },
                          pre: {
                            component: ({ children }) => (
                              <pre className="bg-secondary p-4 rounded-xl overflow-x-auto text-xs font-mono mb-4">
                                {children}
                              </pre>
                            ),
                          },
                        },
                      }}
                    >
                      {post.content}
                    </Markdown>
                  ) : (
                    <p className="text-foreground/60 text-center py-8">
                      Article content is being prepared.
                    </p>
                  )}
                </article>

                {/* Tags */}
                {post.tags && post.tags.length > 0 && (
                  <div className="mt-10 pt-6 border-t border-border/60 flex items-center gap-2 flex-wrap">
                    <Tag className="w-4 h-4 text-foreground/50" />
                    {post.tags.map((tag, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 bg-secondary border border-border/80 text-foreground/75 text-xs rounded-lg"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Share Box */}
                <BlogShareButton title={post.title} excerpt={post.excerpt} isEn={true} />
              </AnimatedSection>
            </div>

            {/* Sidebar (4 Cols) */}
            <div className="lg:col-span-4">
              <div className="sticky top-24 space-y-6">
                {/* Author Card */}
                <div className="bg-card border border-border/80 rounded-2xl p-5 sm:p-6">
                  <h4 className="text-xs font-bold text-foreground mb-3 uppercase tracking-wider">
                    About the Author
                  </h4>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold text-sm shrink-0">
                      KL
                    </div>
                    <div>
                      <p className="text-sm font-bold text-foreground">{post.author}</p>
                      <p className="text-foreground/50 text-xs">KreativLabs editorial team</p>
                    </div>
                  </div>
                  <p className="text-foreground/70 text-xs leading-relaxed">
                    Stories and practical guides about websites, design, and digital tools for
                    businesses.
                  </p>
                </div>

                {/* Consultation CTA */}
                <div className="bg-card border border-primary/30 rounded-2xl p-5 sm:p-6">
                  <h4 className="text-sm font-bold text-foreground mb-2">
                    Need a Professional Web Solution?
                  </h4>
                  <p className="text-xs text-foreground/70 leading-relaxed mb-4">
                    Consult your business website or POS system needs directly with our expert team.
                  </p>
                  <a
                    href={`https://wa.me/${WHATSAPP_NUMBER}?text=Hello%20KreativLabs,%20I'm%20interested%20in%20a%20website%20consultation`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 transition-colors"
                  >
                    Consult via WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Related Articles (Internal Linking SEO) */}
          {relatedPosts.length > 0 && (
            <section aria-label="Related Articles" className="mt-16">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
                  Related Articles
                </h2>
                <Link
                  href="/en/blog"
                  className="text-xs sm:text-sm font-semibold text-primary hover:underline"
                >
                  View All →
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                {relatedPosts.map((related) => (
                  <Link
                    key={related.slug}
                    href={`/en/blog/${related.slug}`}
                    className="group bg-card border border-border/80 hover:border-primary/50 rounded-2xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className="relative w-full aspect-16/10 bg-secondary overflow-hidden border-b border-border/50">
                      <Image
                        src={related.image}
                        alt={related.title}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        sizes="(max-width: 640px) 100vw, 33vw"
                      />
                    </div>
                    <div className="p-4 flex flex-col grow justify-between">
                      <div>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-primary block mb-1.5">
                          {related.category}
                        </span>
                        <h3 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2 leading-snug mb-2">
                          {related.title}
                        </h3>
                      </div>
                      <span className="text-[11px] text-foreground/50">{related.date}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Bottom Banner */}
          <AnimatedSection animation="fade-up" delay={150}>
            <div className="bg-card border border-border/80 rounded-2xl p-8 sm:p-10 text-center mt-16">
              <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-2">
                Explore More Articles
              </h2>
              <p className="text-xs sm:text-sm text-foreground/70 mb-5">
                Discover more practical tips and insights to accelerate your business growth.
              </p>
              <Link
                href="/en/blog"
                className="inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-secondary border border-border hover:border-primary/40 text-foreground text-xs sm:text-sm font-medium hover:text-primary transition-colors"
              >
                View All Articles
              </Link>
            </div>
          </AnimatedSection>
        </div>
      </section>

      <Footer />
      <WhatsAppButton />
    </main>
  );
}
