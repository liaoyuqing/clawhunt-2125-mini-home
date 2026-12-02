import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { mockHomeEmptyPayload, mockHomePayload } from '../miniprogram/core/mock-home';
import { USE_MOCK } from '../miniprogram/config';
import { fetchHome } from '../miniprogram/services/home';

interface RequestOptions {
  url: string;
  dataType: string;
  success: (res: { statusCode: number; data: string }) => void;
  fail: (err: { errMsg: string }) => void;
}

type PageDefinition = Record<string, unknown> & {
  data: Record<string, unknown>;
  onLoad: (query: Record<string, string | undefined>) => void;
  onShow: () => void;
};

const requests: RequestOptions[] = [];
let pageDefinition: PageDefinition | null = null;
let page: PageDefinition & { data: Record<string, unknown>; setData: (patch: Record<string, unknown>) => void };

function flush(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

beforeEach(async () => {
  requests.length = 0;
  pageDefinition = null;
  (globalThis as unknown as { wx: unknown }).wx = {
    request: vi.fn((options: RequestOptions) => {
      requests.push(options);
    }),
    getStorageSync: vi.fn(() => ''),
    stopPullDownRefresh: vi.fn(),
    showModal: vi.fn(),
    showToast: vi.fn(),
    navigateTo: vi.fn(),
    switchTab: vi.fn(),
  };
  (globalThis as unknown as { getApp: unknown }).getApp = () => ({ globalData: { verified: false, pendingSearchFocus: false } });
  (globalThis as unknown as { Page: unknown }).Page = (definition: PageDefinition) => {
    pageDefinition = definition;
  };
  vi.resetModules();
  await import('../miniprogram/pages/home/index');
  const definition = pageDefinition as PageDefinition;
  page = {
    ...definition,
    data: JSON.parse(JSON.stringify(definition.data)),
    setData(patch: Record<string, unknown>) {
      Object.assign(this.data, patch);
    },
  } as typeof page;
});

afterAll(() => {
  delete (globalThis as unknown as { Page?: unknown }).Page;
  delete (globalThis as unknown as { getApp?: unknown }).getApp;
  delete (globalThis as unknown as { wx?: unknown }).wx;
});

describe('首页首次进入的状态转移（真实页面代码）', () => {
  it('onLoad 第一帧即为 loading，且立刻发出 1 次请求', () => {
    page.onLoad({});
    expect(page.data.phase).toBe('loading');
    expect(requests).toHaveLength(1);
    expect(requests[0].url).toBe('/api/mini/home');
    expect(requests[0].dataType).toBe('text');
  });

  it('请求失败进入 error 并保留错误文案', async () => {
    page.onLoad({});
    requests[0].fail({ errMsg: 'request:fail timeout' });
    await flush();
    expect(page.data.phase).toBe('error');
    expect(page.data.errorText).toBe('request:fail timeout');
  });

  it('请求成功进入 ready，并按 hasResources/hasEvents 决定推荐区', async () => {
    page.onLoad({});
    requests[0].success({ statusCode: 200, data: JSON.stringify(mockHomePayload) });
    await flush();
    expect(page.data.phase).toBe('ready');
    expect(page.data.hasResources).toBe(true);
    expect(page.data.hasEvents).toBe(true);
    expect((page.data.resources as unknown[]).length).toBe(6);
  });

  it('推荐区为空时 hasResources/hasEvents 为 false（整块隐藏）', async () => {
    page.onLoad({});
    requests[0].success({ statusCode: 200, data: JSON.stringify(mockHomeEmptyPayload) });
    await flush();
    expect(page.data.phase).toBe('ready');
    expect(page.data.hasResources).toBe(false);
    expect(page.data.hasEvents).toBe(false);
  });

  it('重复 onShow 不产生第二次请求（单飞）', async () => {
    page.onLoad({});
    requests[0].success({ statusCode: 200, data: JSON.stringify(mockHomePayload) });
    await flush();
    page.onShow();
    page.onShow();
    expect(requests).toHaveLength(1);
  });

  it('请求未结束时再次触发加载不会二次请求（单飞）', async () => {
    page.onLoad({});
    (page as unknown as { loadData: (refresh: boolean) => void }).loadData(true);
    expect(requests).toHaveLength(1);
  });
});

describe('mock 与真实请求隔离', () => {
  it('USE_MOCK=false：fetchHome 只走 wx.request，不返回 mock 数据', async () => {
    expect(USE_MOCK).toBe(false);
    const fetchPromise = fetchHome({});
    expect(requests).toHaveLength(1);
    requests[0].success({ statusCode: 200, data: JSON.stringify({ banners: [], entries: [] }) });
    const payload = await fetchPromise;
    expect(payload.banners).toHaveLength(0);
    expect(payload.banners).not.toHaveLength(mockHomePayload.banners.length);
  });
});
