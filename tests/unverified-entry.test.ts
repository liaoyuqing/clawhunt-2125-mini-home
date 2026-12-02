import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { mockHomePayload } from '../miniprogram/core/mock-home';
import { setVerified } from '../miniprogram/services/session';

interface RequestOptions {
  url: string;
  success: (res: { statusCode: number; data: string }) => void;
  fail: (err: { errMsg: string }) => void;
}

interface PageDefinition extends Record<string, unknown> {
  data: Record<string, unknown>;
  onLoad: (query: Record<string, string | undefined>) => void;
  onTapResource: (event: { currentTarget: { dataset: { id: string } } }) => Promise<void>;
  onVerifyPromptConfirm: () => void;
}

const requests: RequestOptions[] = [];
let modalCalls: Record<string, unknown>[] = [];
let navigateCalls: { url: string }[] = [];
let switchTabCalls: { url: string }[] = [];
let pageDefinition: PageDefinition | null = null;
let storage: Record<string, string | null> = {};
let page: PageDefinition & { data: Record<string, unknown>; setData: (patch: Record<string, unknown>) => void };

function flush(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

function createPage() {
  const definition = pageDefinition as PageDefinition;
  page = {
    ...definition,
    data: JSON.parse(JSON.stringify(definition.data)),
    setData(patch: Record<string, unknown>) {
      Object.assign(this.data, patch);
    },
  } as typeof page;
}

/** 打开首页并让请求成功返回，使入口格数据就位。 */
async function loadReady() {
  createPage();
  page.onLoad({});
  expect(requests).toHaveLength(1);
  requests[0].success({ statusCode: 200, data: JSON.stringify(mockHomePayload) });
  await flush();
}

beforeEach(async () => {
  requests.length = 0;
  modalCalls = [];
  navigateCalls = [];
  switchTabCalls = [];
  pageDefinition = null;
  storage = {};
  setVerified(false);
  (globalThis as unknown as { wx: unknown }).wx = {
    request: vi.fn((options: RequestOptions) => {
      requests.push(options);
    }),
    getStorageSync: vi.fn((key: string) => (key in storage ? storage[key] : null)),
    setStorageSync: vi.fn((key: string, value: string) => {
      storage[key] = value;
    }),
    stopPullDownRefresh: vi.fn(),
    showModal: vi.fn((options: Record<string, unknown>) => {
      modalCalls.push(options);
    }),
    showToast: vi.fn(),
    navigateTo: vi.fn((options: { url: string }) => {
      navigateCalls.push(options);
    }),
    switchTab: vi.fn((options: { url: string }) => {
      switchTabCalls.push(options);
    }),
  };
  (globalThis as unknown as { getApp: unknown }).getApp = () => ({ globalData: { verified: false, pendingSearchFocus: false } });
  (globalThis as unknown as { Page: unknown }).Page = (definition: PageDefinition) => {
    pageDefinition = definition;
  };
  vi.resetModules();
  await import('../miniprogram/pages/home/index');
});

afterAll(() => {
  delete (globalThis as unknown as { Page?: unknown }).Page;
  delete (globalThis as unknown as { getApp?: unknown }).getApp;
  delete (globalThis as unknown as { wx?: unknown }).wx;
});

describe('AC2 模拟未认证会话的入口点击校验', () => {
  it('未认证（session 为 null）点仅认证入口：不跳详情，只弹认证提示', async () => {
    storage['session'] = null;
    await loadReady();

    await page.onTapResource({ currentTarget: { dataset: { id: 'en-03' } } });
    await flush();

    expect(navigateCalls).toHaveLength(0);
    expect(switchTabCalls).toHaveLength(0);
    expect(modalCalls).toHaveLength(1);
    expect(modalCalls[0].title).toBe('需要会员认证');
    expect(modalCalls[0].showCancel).toBe(false);

    // 提示确认后进入会员认证页，而不是继续跳入口详情
    page.onVerifyPromptConfirm();
    expect(navigateCalls).toHaveLength(1);
    expect(navigateCalls[0].url).toBe('/pages/member/auth');
  });

  it('已认证（session.verified=true）点同一入口：直接跳转，不弹窗', async () => {
    storage['session'] = JSON.stringify({ verified: true });
    await loadReady();

    await page.onTapResource({ currentTarget: { dataset: { id: 'en-03' } } });
    await flush();

    expect(modalCalls).toHaveLength(0);
    expect(navigateCalls).toHaveLength(1);
    expect(navigateCalls[0].url).toBe('/pages/finance/index');
  });

  it('普通入口（visible_to=all）不校验会话，直接切换 tab', async () => {
    storage['session'] = null;
    await loadReady();

    await page.onTapResource({ currentTarget: { dataset: { id: 'en-01' } } });
    await flush();

    expect(modalCalls).toHaveLength(0);
    expect(switchTabCalls).toHaveLength(1);
    expect(switchTabCalls[0].url).toBe('/pages/opportunity/index');
    expect(navigateCalls).toHaveLength(0);
  });
});
