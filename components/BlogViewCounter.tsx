"use client";

import { useEffect, useState } from "react";
import { Eye } from "lucide-react";

interface BlogViewCounterProps {
  slug: string;
  locale?: "id" | "en";
}

export function formatViewCount(count: number, locale: "id" | "en" = "id"): string {
  if (count >= 1000) {
    const formatted = (count / 1000).toFixed(1).replace(/\.0$/, "");
    return locale === "en" ? `${formatted}k` : `${formatted.replace(".", ",")} rb`;
  }
  return count.toLocaleString(locale === "en" ? "en-US" : "id-ID");
}

export default function BlogViewCounter({ slug, locale = "id" }: BlogViewCounterProps) {
  const [views, setViews] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    const storageKey = `kl_blog_viewed_${slug}`;

    async function syncViews() {
      try {
        let alreadyViewed = false;
        try {
          alreadyViewed = window.sessionStorage.getItem(storageKey) === "1";
        } catch {
          alreadyViewed = false;
        }

        const res = alreadyViewed
          ? await fetch(`/api/blog-views?slug=${encodeURIComponent(slug)}`, { cache: "no-store" })
          : await fetch("/api/blog-views", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ slug }),
              cache: "no-store",
            });

        if (!res.ok) return;
        const data = (await res.json()) as { views?: number };
        if (!alreadyViewed) {
          try {
            window.sessionStorage.setItem(storageKey, "1");
          } catch {
            // Abaikan jika sessionStorage tidak tersedia.
          }
        }
        if (!cancelled && typeof data.views === "number") {
          setViews(data.views);
        }
      } catch {
        // Jangan ganggu tampilan artikel jika endpoint gagal dihubungi.
      }
    }

    syncViews();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const label =
    views === null
      ? "…"
      : locale === "en"
        ? `${formatViewCount(views, "en")} ${views === 1 ? "view" : "views"}`
        : `${formatViewCount(views, "id")} kali dilihat`;

  return (
    <span className="flex items-center gap-1.5 tabular-nums">
      <Eye className="w-3.5 h-3.5" />
      <span>{label}</span>
    </span>
  );
}
