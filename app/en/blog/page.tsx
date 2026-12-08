"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import NavbarEN from "@/components/NavbarEN";
import WhatsAppButton from "@/components/WhatsAppButton";
import Footer from "@/components/sections/en/Footer";
import { ArrowRight, Calendar, Clock, Eye, Search, X } from "lucide-react";
import { formatViewCount } from "@/components/BlogViewCounter";
import AnimatedSection from "@/components/AnimatedSection";
import FadeInStagger from "@/components/FadeInStagger";
import Image from "next/image";
import Link from "next/link";
import { blogPosts } from "@/data/blogs";

function parseDateIndonesian(dateStr: string): Date {
  const months: { [key: string]: number } = {
    Januari: 0,
    Februari: 1,
    Maret: 2,
    April: 3,
    Mei: 4,
    Juni: 5,
    Juli: 6,
    Agustus: 7,
    September: 8,
    Oktober: 9,
    November: 10,
    Desember: 11,
  };
  const parts = dateStr.split(" ");
  if (parts.length === 3) {
    const day = parseInt(parts[0], 10);
    const month = months[parts[1]] || 0;
    const year = parseInt(parts[2], 10);
    return new Date(year, month, day);
  }
  return new Date();
}

function subscribeToUrlSearch(callback: () => void) {
  window.addEventListener("popstate", callback);
  return () => window.removeEventListener("popstate", callback);
}

function getUrlSearchSnapshot() {
  return new URLSearchParams(window.location.search).get("search") ?? "";
}

function getServerSearchSnapshot() {
  return "";
}

export default function BlogPageEN() {
  const [viewsMap, setViewsMap] = useState<Record<string, number>>({});
  const urlSearch = useSyncExternalStore(
    subscribeToUrlSearch,
    getUrlSearchSnapshot,
    getServerSearchSnapshot
  );
  const [customQuery, setCustomQuery] = useState<string | null>(null);
  const searchQuery = customQuery ?? urlSearch;
  const [selectedCategory, setSelectedCategory] = useState("All");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/blog-views", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { views?: Record<string, number> } | null) => {
        if (!cancelled && data?.views) setViewsMap(data.views);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(blogPosts.map((post) => post.category)))],
    []
  );

  const sortedPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...blogPosts]
      .sort((a, b) => parseDateIndonesian(b.date).getTime() - parseDateIndonesian(a.date).getTime())
      .filter((post) => {
        const matchesCategory = selectedCategory === "All" || post.category === selectedCategory;
        const matchesQuery =
          !q ||
          post.title.toLowerCase().includes(q) ||
          post.excerpt.toLowerCase().includes(q) ||
          post.category.toLowerCase().includes(q) ||
          post.tags.some((t) => t.toLowerCase().includes(q));
        return matchesCategory && matchesQuery;
      });
  }, [searchQuery, selectedCategory]);

  return (
    <main className="min-h-screen bg-background overflow-x-hidden w-full">
      <NavbarEN />

      {/* Hero Header */}
      <section className="relative pt-28 pb-10 bg-background overflow-hidden w-full">
        <div className="container mx-auto px-4 sm:px-6 relative z-10 max-w-6xl">
          <AnimatedSection animation="fade-up">
            <div className="text-center max-w-2xl mx-auto">
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-foreground tracking-tight mb-3">
                Insights & <span className="text-primary">Digital Strategy</span>
              </h1>
              <p className="text-foreground/70 text-sm sm:text-base leading-relaxed">
                Practical guides and actionable insights on web engineering, modern design, SEO, and
                business growth.
              </p>

              {/* Search & Category Filter */}
              <div className="mt-7 space-y-4">
                <div className="relative max-w-md mx-auto">
                  <Search className="w-4 h-4 text-foreground/45 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setCustomQuery(e.target.value)}
                    placeholder="Search articles, business tips, AI, SEO..."
                    aria-label="Search blog articles"
                    className="w-full pl-10 pr-9 py-2.5 rounded-full bg-card border border-border/80 text-xs sm:text-sm text-foreground placeholder:text-foreground/45 focus:outline-none focus:border-primary transition-colors"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setCustomQuery("")}
                      aria-label="Clear search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground/45 hover:text-foreground"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                        selectedCategory === cat
                          ? "bg-primary text-primary-foreground"
                          : "bg-card border border-border/80 text-foreground/70 hover:border-primary/50 hover:text-primary"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* Blog Grid */}
      <section className="py-8 pb-20 bg-background">
        <div className="container mx-auto px-4 sm:px-6 max-w-6xl">
          {sortedPosts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {sortedPosts.map((post, index) => (
                <FadeInStagger key={post.id} index={index} delay={40}>
                  <Link href={`/en/blog/${post.slug}`} className="block h-full">
                    <div className="group h-full flex flex-col justify-between bg-card border border-border/80 hover:border-primary/50 rounded-2xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
                      {/* Post Thumbnail */}
                      <div className="relative w-full aspect-16/10 bg-secondary overflow-hidden border-b border-border/50">
                        <Image
                          src={post.image}
                          alt={post.title}
                          fill
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        />
                        <div className="absolute inset-0 bg-linear-to-t from-background/30 via-transparent to-transparent pointer-events-none" />
                      </div>

                      {/* Post Details */}
                      <div className="p-5 sm:p-6 flex flex-col justify-between grow">
                        <div>
                          <div className="flex items-center justify-between text-xs text-foreground/50 mb-2">
                            <span className="font-semibold text-primary uppercase tracking-wider text-[11px]">
                              {post.category}
                            </span>
                            <div className="flex items-center gap-3 tabular-nums">
                              <span className="flex items-center gap-1">
                                <Eye className="w-3 h-3" />
                                <span>{formatViewCount(viewsMap[post.slug] ?? 0, "en")}</span>
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                <span>{post.readTime}</span>
                              </span>
                            </div>
                          </div>

                          <h2 className="text-base sm:text-lg font-bold text-foreground mb-2 group-hover:text-primary transition-colors line-clamp-2 leading-snug">
                            {post.title}
                          </h2>

                          <p className="text-foreground/70 text-xs sm:text-sm line-clamp-2 leading-relaxed mb-4">
                            {post.excerpt}
                          </p>
                        </div>

                        {/* Card Bottom Meta */}
                        <div className="pt-3 border-t border-border/40 flex items-center justify-between text-xs font-semibold text-primary">
                          <span className="text-foreground/50 font-normal text-[11px] flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {post.date}
                          </span>
                          <span className="inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                            Read Article
                            <ArrowRight className="w-3 h-3" />
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                </FadeInStagger>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <p className="text-foreground/60 text-base">No articles published yet.</p>
            </div>
          )}

          {/* Consultation Banner */}
          <AnimatedSection animation="fade-up" delay={150}>
            <div className="bg-card border border-border/80 rounded-2xl p-8 sm:p-12 text-center mt-16 max-w-4xl mx-auto">
              <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-3 tracking-tight">
                Looking to Build Your Next Web Project?
              </h2>
              <p className="text-xs sm:text-sm text-foreground/70 max-w-lg mx-auto leading-relaxed mb-6">
                Discuss your business goals and custom technical requirements with the KreativLabs
                team.
              </p>

              <Link
                href="/en#contact"
                className="inline-flex items-center justify-center px-7 py-3 rounded-full bg-primary text-primary-foreground text-xs sm:text-sm font-semibold hover:bg-primary/90 transition-all hover:shadow-md hover:-translate-y-0.5"
              >
                Start Free Consultation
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
