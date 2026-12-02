import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';

// 本文件只验证 mock 分支：强制把 USE_MOCK 打开，观察骨架态是否真实可见。
vi.mock('../miniprogram/config', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../miniprogram/config')>();
  return { ...actual, USE_MOCK: true };
});

const setDataCalls: Array<Record<string, unknown>> = [];
let pageDef: Record<string, unknown> | null = null;
let page: any = null;

function flush(ms = 0): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

beforeEach(async () => {
  setDataCalls.length = 0;
  pageDef = null;
  (globalThis as unknown as { wx: unknown }).wx = {
    request: vi.fn(),
    getStorageSync: vi.fn(() => ''),
    stopPullDownRefresh: vi.fn(),
    showModal: vi.fn(),
    showToast: vi.fn(),
    navigateTo: vi.fn(),
    switchTab: vi.fn(),
  };
  (globalThis as unknown as { getApp: unknown }).getApp = () => ({ globalData: { verified: false } });
  (globalThis as unknown as { Page: unknown }).Page = (definition: Record<string, unknown>) => {
    pageDef = definition;
  };
  vi.resetModules();
  await import('../miniprogram/pages/home/index');
  const definition = pageDef as any;
  page = {
    ...definition,
    data: JSON.parse(JSON.stringify(definition.data)),
    setData(this: any, patch: Record<string, unknown>) {
      setDataCalls.push({ ...patch });
      Object.assign(this.data, patch);
    },
  };
});

afterAll(() => {
  delete (globalThis as unknown as { Page?: unknown }).Page;
  delete (globalThis as unknown as { getApp?: unknown }).getApp;
  delete (globalThis as unknown as { wx?: unknown }).wx;
});

describe('AC1 mock 分支确定性延迟（骨架态真实可见）', () => {
  it('mock 模式下 onLoad 同一 tick 即为 loading，setData 首项即 {phase:"loading"}', () => {
    page.onLoad({});
    expect(page.data.phase).toBe('loading');
    expect(setDataCalls[0]).toEqual({ phase: 'loading' });
  });

  it('mock 延迟 600ms 期间保持 loading，延迟结束后进入 ready，且不发网络请求', async () => {
    page.onLoad({});
    await flush(1);
    expect(page.data.phase).toBe('loading');
    await flush(700);
    expect(page.data.phase).toBe('ready');
    expect(page.data.hasResources).toBe(true);
    expect((globalThis as any).wx.request).not.toHaveBeenCalled();
  });
});