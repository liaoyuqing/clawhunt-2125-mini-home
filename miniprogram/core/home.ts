import type {
  HomeBanner,
  HomeEntry,
  HomeEvent,
  HomePayload,
  HomeResource,
  HomeStats,
} from './types';

export const LIMITS = {
  entries: 8,
  entriesPerRow: 4,
  resources: 6,
  events: 3,
} as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function str(value: unknown, fallback = ''): string {
  return typeof value === 'string' && value.trim() !== '' ? value : fallback;
}

function int(value: unknown, fallback = 0): number {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? Math.max(0, Math.round(n)) : fallback;
}

function arrayOf<T>(value: unknown, map: (item: Record<string, unknown>) => T | null): T[] {
  if (!Array.isArray(value)) return [];
  const out: T[] = [];
  for (const item of value) {
    if (!isRecord(item)) continue;
    const mapped = map(item);
    if (mapped) out.push(mapped);
  }
  return out;
}

export function normalizeBanner(item: Record<string, unknown>): HomeBanner | null {
  const id = str(item.id);
  const image = str(item.image);
  if (!id || !image) return null;
  return {
    id,
    title: str(item.title),
    image,
    target_path: str(item.target_path),
  };
}

export function normalizeEntry(item: Record<string, unknown>): HomeEntry | null {
  const id = str(item.id);
  const title = str(item.title);
  if (!id || !title) return null;
  return {
    id,
    title,
    icon: str(item.icon, 'app'),
    visible_to: item.visible_to === 'verified' ? 'verified' : 'all',
    path: str(item.path),
  };
}

export function normalizeResource(item: Record<string, unknown>): HomeResource | null {
  const id = str(item.id);
  const title = str(item.title);
  if (!id || !title) return null;
  return {
    id,
    title,
    category: str(item.category, '资源'),
    org_name: str(item.org_name),
    cover: str(item.cover),
    published_at: str(item.published_at),
  };
}

export function normalizeEvent(item: Record<string, unknown>): HomeEvent | null {
  const id = str(item.id);
  const title = str(item.title);
  if (!id || !title) return null;
  const total = int(item.total_seats);
  const remaining = int(item.remaining_seats);
  return {
    id,
    title,
    cover: str(item.cover),
    start_at: str(item.start_at),
    remaining_seats: total > 0 ? Math.min(remaining, total) : remaining,
    total_seats: total,
  };
}

function normalizeStats(value: unknown): HomeStats {
  if (!isRecord(value)) return { resource_count: 0, member_company_count: 0 };
  return {
    resource_count: int(value.resource_count),
    member_company_count: int(value.member_company_count),
  };
}

/** 把接口原始响应收敛成页面可用的结构：过滤坏数据，并按上限截断。 */
export function normalizeHome(raw: unknown): HomePayload {
  if (!isRecord(raw)) {
    return { banners: [], entries: [], resources: [], events: [], stats: { resource_count: 0, member_company_count: 0 } };
  }
  const banners = arrayOf(raw.banners, normalizeBanner);
  const entries = arrayOf(raw.entries, normalizeEntry).slice(0, LIMITS.entries);
  const resources = arrayOf(raw.resources, normalizeResource).slice(0, LIMITS.resources);
  const events = arrayOf(raw.events, normalizeEvent).slice(0, LIMITS.events);
  return { banners, entries, resources, events, stats: normalizeStats(raw.stats) };
}

export interface HomeSections {
  banners: HomeBanner[];
  entries: HomeEntry[];
  resources: HomeResource[];
  events: HomeEvent[];
  hasBanners: boolean;
  hasEntries: boolean;
  hasResources: boolean;
  hasEvents: boolean;
}

/** 某个推荐区没有数据时，整个区块隐藏（而不是渲染空标题）。 */
export function buildSections(payload: HomePayload): HomeSections {
  return {
    banners: payload.banners,
    entries: payload.entries,
    resources: payload.resources,
    events: payload.events,
    hasBanners: payload.banners.length > 0,
    hasEntries: payload.entries.length > 0,
    hasResources: payload.resources.length > 0,
    hasEvents: payload.events.length > 0,
  };
}
