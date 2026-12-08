import { NextRequest, NextResponse } from "next/server";
import { getAllBlogSlugs } from "@/data/blogs";
import { getAllBlogViews, getBlogViewCount, incrementBlogViewCount } from "@/lib/blog-views";

const validSlugs = getAllBlogSlugs();
const validSlugSet = new Set(validSlugs);

const RATE_LIMIT_WINDOW = 60 * 1000;
const MAX_POSTS_PER_WINDOW = 30;
const MAX_TRACKED_IPS = 5000;
const ipRequests = new Map<string, { count: number; timestamp: number }>();

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const realIp = request.headers.get("x-real-ip");
  return forwarded?.split(",").pop()?.trim() || realIp?.trim() || "unknown";
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  if (ipRequests.size >= MAX_TRACKED_IPS) {
    for (const [key, entry] of ipRequests) {
      if (now - entry.timestamp > RATE_LIMIT_WINDOW) ipRequests.delete(key);
    }
  }
  const existing = ipRequests.get(ip);
  if (!existing || now - existing.timestamp > RATE_LIMIT_WINDOW) {
    ipRequests.set(ip, { count: 1, timestamp: now });
    return false;
  }
  existing.count += 1;
  return existing.count > MAX_POSTS_PER_WINDOW;
}

export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get("slug")?.trim();

  if (slug) {
    if (!validSlugSet.has(slug)) {
      return NextResponse.json({ error: "Artikel tidak ditemukan" }, { status: 404 });
    }
    const views = await getBlogViewCount(slug);
    return NextResponse.json({ slug, views }, { headers: { "Cache-Control": "no-store" } });
  }

  const views = await getAllBlogViews(validSlugs);
  return NextResponse.json({ views }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Terlalu banyak permintaan" },
      { status: 429, headers: { "Cache-Control": "no-store" } }
    );
  }

  let body: { slug?: unknown };
  try {
    body = (await request.json()) as { slug?: unknown };
  } catch {
    return NextResponse.json({ error: "Payload tidak valid" }, { status: 400 });
  }

  const slug = typeof body.slug === "string" ? body.slug.trim() : "";
  if (!slug || !validSlugSet.has(slug)) {
    return NextResponse.json({ error: "Artikel tidak ditemukan" }, { status: 404 });
  }

  const views = await incrementBlogViewCount(slug);
  return NextResponse.json({ slug, views }, { headers: { "Cache-Control": "no-store" } });
}
