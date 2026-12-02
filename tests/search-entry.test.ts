import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  OPPORTUNITY_FOCUS_KEY,
  OPPORTUNITY_FOCUS_SEARCH,
} from '../miniprogram/core/search-focus';

const storage = new Map<string, unknown>();
let pageDef: Record<string, unknown> | null = null;
let page: any = null;

function flush(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

function setupGlobals(): void {
  storage.clear();
  pageDef = null;
  (globalThis as unknown as { wx: unknown }).wx = {
    request: vi.fn(),
    getStorageSync: vi.fn((key: string) => (storage.has(key) ? storage.get(key) : '')),
    setStorageSync: vi.fn((key: string, value: unknown) => { storage.set(key, value); }),
    removeStorageSync: vi.fn((key: string) => { storage.delete(key); }),
    switchTab: vi.fn(),
    navigateTo: vi.fn(),
    showModal: vi.fn(),
    showToast: vi.fn(),
    stopPullDownRefresh: vi.fn(),
  };
  (globalThis as unknown as { getApp: unknown }).getApp = () => ({ globalData: { verified: false } });
  (globalThis as unknown as { Page: unknown }).Page = (definition: Record<string, unknown>) => {
    pageDef = definition;
  };
}

async function loadPage(modulePath: string): Promise<any> {
  vi.resetModules();
  await import(modulePath);
  const definition = pageDef as any;
  return {
    ...definition,
    data: JSON.parse(JSON.stringify(definition.data)),
    setData(this: any, patch: Record<string, unknown>) { Object.assign(this.data, patch); },
  };
}

afterAll(() => {
  delete (globalThis as unknown as { Page?: unknown }).Page;
  delete (globalThis as unknown as { getApp?: unknown }).getApp;
  delete (globalThis as unknown as { wx?: unknown }).wx;
});

describe('AC1b 首页顶部搜索框（只读展示，点击切到商机 tab）', () => {
  beforeEach(async () => {
    setupGlobals();
    page = await loadPage('../miniprogram/pages/home/index');
  });

  it('点击搜索框调用 switchTab 1 次且 url 指向商机页，并写入聚焦标记', () => {
    page.onTapSearch();
    const wxObj = (globalThis as any).wx;
    expect(wxObj.switchTab).toHaveBeenCalledTimes(1);
    expect(wxObj.switchTab.mock.calls[0][0].url).toBe('/pages/opportunity/index');
    expect(wxObj.setStorageSync).toHaveBeenCalledWith(OPPORTUNITY_FOCUS_KEY, OPPORTUNITY_FOCUS_SEARCH);
    expect(storage.get(OPPORTUNITY_FOCUS_KEY)).toBe(OPPORTUNITY_FOCUS_SEARCH);
  });

  it('搜索框只读展示：页面不接管输入（无搜索输入值）', () => {
    expect(page.onTapSearch).toBeTypeOf('function');
    expect((page.data as Record<string, unknown>).searchValue).toBeUndefined();
    expect((page.data as Record<string, unknown>).keyword).toBeUndefined();
  });
});

describe('AC1b 商机页带标记进入 → 聚焦资源搜索', () => {
  beforeEach(async () => {
    setupGlobals();
    page = await loadPage('../miniprogram/pages/opportunity/index');
  });

  it('storage 标记为 search 时，onShow 下一帧 searchFocus 变 true 并清除标记', async () => {
    storage.set(OPPORTUNITY_FOCUS_KEY, OPPORTUNITY_FOCUS_SEARCH);
    page.onShow();
    expect(page.data.searchFocus).toBe(false); // setTimeout(...,0) 尚未执行
    await flush();
    expect(page.data.searchFocus).toBe(true);
    expect(storage.has(OPPORTUNITY_FOCUS_KEY)).toBe(false);
  });

  it('无标记进入不聚焦，且不改动 storage', () => {
    page.onShow();
    expect(page.data.searchFocus).toBe(false);
    expect(storage.has(OPPORTUNITY_FOCUS_KEY)).toBe(false);
  });

  it('清空关键词后重新聚焦搜索框', () => {
    page.onClear();
    expect(page.data.searchFocus).toBe(true);
  });
});