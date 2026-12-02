import { describe, expect, it } from 'vitest';
import { buildSections, LIMITS, normalizeHome } from '../miniprogram/core/home';
import { mockHomeEmptyPayload, mockHomePayload } from '../miniprogram/core/mock-home';

function repeatEntry(i: number) {
  return { id: 'en-' + i, title: '入口 ' + i, icon: 'app', visible_to: 'all', path: '/pages/home/index' };
}

describe('normalizeHome', () => {
  it('保留完整 mock 数据的数量：3 轮播 / 8 入口 / 6 资源 / 3 活动', () => {
    const payload = normalizeHome(mockHomePayload);
    expect(payload.banners).toHaveLength(3);
    expect(payload.entries).toHaveLength(8);
    expect(payload.resources).toHaveLength(6);
    expect(payload.events).toHaveLength(3);
  });

  it('入口格最多 8 个：传入 11 个只保留前 8 个', () => {
    const payload = normalizeHome({ entries: Array.from({ length: 11 }, (_, i) => repeatEntry(i)) });
    expect(payload.entries).toHaveLength(LIMITS.entries);
    expect(payload.entries[0].id).toBe('en-0');
    expect(payload.entries[7].id).toBe('en-7');
  });

  it('推荐资源最多 6 条', () => {
    const resources = Array.from({ length: 9 }, (_, i) => ({ id: 'rs-' + i, title: '资源 ' + i }));
    expect(normalizeHome({ resources }).resources).toHaveLength(LIMITS.resources);
  });

  it('推荐活动最多 3 条', () => {
    const events = Array.from({ length: 5 }, (_, i) => ({ id: 'ev-' + i, title: '活动 ' + i }));
    expect(normalizeHome({ events }).events).toHaveLength(LIMITS.events);
  });

  it('缺 id 或缺标题的脏数据被丢弃', () => {
    const payload = normalizeHome({
      banners: [{ title: '无图', target_path: '/x' }, { id: 'b1', image: '/a.jpg' }],
      entries: [{ id: 'e1' }, { id: 'e2', title: '正常' }],
      resources: [{ title: '无 id' }],
      events: [{ id: 'ev1' }],
    });
    expect(payload.banners.map((b) => b.id)).toEqual(['b1']);
    expect(payload.entries.map((e) => e.id)).toEqual(['e2']);
    expect(payload.resources).toHaveLength(0);
    expect(payload.events).toHaveLength(0);
  });

  it('剩余名额不超过总名额，且非法数字回落为 0', () => {
    const payload = normalizeHome({
      events: [
        { id: 'ev-1', title: '溢出', remaining_seats: 99, total_seats: 40 },
        { id: 'ev-2', title: '非法', remaining_seats: 'x', total_seats: -3 },
      ],
    });
    expect(payload.events[0].remaining_seats).toBe(40);
    expect(payload.events[1].remaining_seats).toBe(0);
    expect(payload.events[1].total_seats).toBe(0);
  });

  it('非对象响应与缺失字段回落为空结构', () => {
    const payload = normalizeHome(null);
    expect(payload).toEqual({ banners: [], entries: [], resources: [], events: [], stats: { resource_count: 0, member_company_count: 0 } });
  });

  it('数据条数值取自 stats', () => {
    const payload = normalizeHome(mockHomePayload);
    expect(payload.stats).toEqual({ resource_count: 128, member_company_count: 96 });
  });

  it('visible_to 只认 verified，其余回落 all', () => {
    const payload = normalizeHome({ entries: [{ id: 'e1', title: 'a', visible_to: 'verified' }, { id: 'e2', title: 'b', visible_to: 'vip' }] });
    expect(payload.entries[0].visible_to).toBe('verified');
    expect(payload.entries[1].visible_to).toBe('all');
  });
});

describe('buildSections', () => {
  it('推荐区为空时对应区块隐藏', () => {
    const sections = buildSections(normalizeHome(mockHomeEmptyPayload));
    expect(sections.hasBanners).toBe(true);
    expect(sections.hasEntries).toBe(true);
    expect(sections.hasResources).toBe(false);
    expect(sections.hasEvents).toBe(false);
  });

  it('推荐区有数据时区块显示', () => {
    const sections = buildSections(normalizeHome(mockHomePayload));
    expect(sections.hasResources).toBe(true);
    expect(sections.hasEvents).toBe(true);
  });

  it('四个列表都为空时全部隐藏', () => {
    const sections = buildSections(normalizeHome({}));
    expect([sections.hasBanners, sections.hasEntries, sections.hasResources, sections.hasEvents]).toEqual([false, false, false, false]);
  });
});
