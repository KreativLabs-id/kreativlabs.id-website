import fs from "node:fs";
import path from "node:path";

const REDIS_HASH_KEY = "kreativlabs:blog:views";
const LOCAL_STORE_PATH = path.join(process.cwd(), ".data", "blog-views.json");

// Fallback in-memory saat berjalan di lingkungan read-only tanpa Redis/KV.
const memoryStore = new Map<string, number>();

function getRedisConfig(): { url: string; token: string } | null {
  const url =
    process.env.UPSTASH_REDIS_REST_URL?.trim() || process.env.KV_REST_API_URL?.trim() || "";
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN?.trim() || process.env.KV_REST_API_TOKEN?.trim() || "";
  if (!url || !token || url.startsWith("your_") || token.startsWith("your_")) {
    return null;
  }
  return { url: url.replace(/\/+$/, ""), token };
}

async function runRedisCommand(command: (string | number)[]): Promise<unknown> {
  const config = getRedisConfig();
  if (!config) return null;

  const response = await fetch(config.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  });

  if (!response.ok) {
    throw new Error(`Redis REST HTTP ${response.status}`);
  }
  const data = (await response.json()) as { result?: unknown };
  return data.result;
}

function readLocalFileStore(): Record<string, number> {
  try {
    if (!fs.existsSync(LOCAL_STORE_PATH)) return {};
    const parsed = JSON.parse(fs.readFileSync(LOCAL_STORE_PATH, "utf8")) as Record<string, unknown>;
    const result: Record<string, number> = {};
    for (const [k, v] of Object.entries(parsed)) {
      const n = Number(v);
      if (Number.isFinite(n) && n >= 0) result[k] = Math.floor(n);
    }
    return result;
  } catch {
    return Object.fromEntries(memoryStore.entries());
  }
}

function writeLocalFileStore(data: Record<string, number>): void {
  for (const [k, v] of Object.entries(data)) {
    memoryStore.set(k, v);
  }
  try {
    fs.mkdirSync(path.dirname(LOCAL_STORE_PATH), { recursive: true });
    fs.writeFileSync(LOCAL_STORE_PATH, JSON.stringify(data, null, 2), "utf8");
  } catch {
    // Abaikan jika filesystem bersifat read-only (mis. Vercel tanpa Redis/KV).
  }
}

export function isPersistentViewsConfigured(): boolean {
  return getRedisConfig() !== null;
}

export async function getAllBlogViews(validSlugs: string[]): Promise<Record<string, number>> {
  const counts: Record<string, number> = {};
  for (const slug of validSlugs) counts[slug] = 0;

  if (getRedisConfig()) {
    try {
      const raw = await runRedisCommand(["HGETALL", REDIS_HASH_KEY]);
      if (Array.isArray(raw)) {
        for (let i = 0; i < raw.length - 1; i += 2) {
          const slug = String(raw[i]);
          const val = Number(raw[i + 1]);
          if (slug in counts && Number.isFinite(val) && val >= 0) {
            counts[slug] = Math.floor(val);
          }
        }
      } else if (raw && typeof raw === "object") {
        for (const [slug, val] of Object.entries(raw as Record<string, unknown>)) {
          const n = Number(val);
          if (slug in counts && Number.isFinite(n) && n >= 0) {
            counts[slug] = Math.floor(n);
          }
        }
      }
      return counts;
    } catch {
      // Fallback ke store lokal/memori jika Redis sementara gagal.
    }
  }

  const local = readLocalFileStore();
  for (const slug of validSlugs) {
    counts[slug] = local[slug] ?? memoryStore.get(slug) ?? 0;
  }
  return counts;
}

export async function getBlogViewCount(slug: string): Promise<number> {
  if (getRedisConfig()) {
    try {
      const raw = await runRedisCommand(["HGET", REDIS_HASH_KEY, slug]);
      const n = Number(raw ?? 0);
      return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
    } catch {
      // Fallback ke store lokal/memori.
    }
  }

  const local = readLocalFileStore();
  return local[slug] ?? memoryStore.get(slug) ?? 0;
}

export async function incrementBlogViewCount(slug: string): Promise<number> {
  if (getRedisConfig()) {
    try {
      const raw = await runRedisCommand(["HINCRBY", REDIS_HASH_KEY, slug, 1]);
      const n = Number(raw ?? 1);
      return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 1;
    } catch {
      // Fallback ke store lokal/memori.
    }
  }

  const local = readLocalFileStore();
  const next = (local[slug] ?? memoryStore.get(slug) ?? 0) + 1;
  local[slug] = next;
  writeLocalFileStore(local);
  return next;
}
