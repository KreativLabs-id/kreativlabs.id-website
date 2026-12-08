import { MetadataRoute } from "next";
import { blogPosts } from "@/data/blogs";
import { blogDateToISO } from "@/lib/blog-date";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://www.kreativlabs.id";

  // Blog posts sitemap entries using each post's real publication date
  const blogEntries: MetadataRoute.Sitemap = blogPosts.map((post) => {
    const iso = blogDateToISO(post.date);
    return {
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: iso ? new Date(iso) : new Date("2026-01-01"),
      changeFrequency: "monthly" as const,
      priority: 0.75,
    };
  });

  const latestBlogDate = blogEntries.reduce((latest, entry) => {
    const d = entry.lastModified instanceof Date ? entry.lastModified : new Date();
    return d > latest ? d : latest;
  }, new Date("2026-01-01"));

  return [
    // Homepage - highest priority
    {
      url: `${baseUrl}/`,
      lastModified: latestBlogDate,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    // Service Pages - High Priority for SEO
    {
      url: `${baseUrl}/services/website`,
      lastModified: latestBlogDate,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${baseUrl}/services/design`,
      lastModified: latestBlogDate,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    // Blog listing page
    {
      url: `${baseUrl}/blog`,
      lastModified: latestBlogDate,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    // English version
    {
      url: `${baseUrl}/en`,
      lastModified: latestBlogDate,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/en/services/website`,
      lastModified: latestBlogDate,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/en/services/design`,
      lastModified: latestBlogDate,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/en/blog`,
      lastModified: latestBlogDate,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    // Legal pages
    {
      url: `${baseUrl}/legal/privacy-policy`,
      lastModified: new Date("2026-05-01"),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/legal/terms-of-service`,
      lastModified: new Date("2026-05-01"),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/legal/cookie-policy`,
      lastModified: new Date("2026-05-01"),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    // Include all blog posts
    ...blogEntries,
  ];
}
