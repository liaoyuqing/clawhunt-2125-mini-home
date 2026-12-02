import { USE_MOCK, config } from '../config';
import { normalizeHome } from '../core/home';
import { loadMockHome, loadMockHomeEmpty } from '../core/mock-home';
import type { HomePayload } from '../core/types';
import { buildHomeUrl } from '../core/scenario';
import type { Scenario } from '../core/scenario';
import { request } from '../utils/request';

export interface FetchHomeOptions {
  scenario?: Scenario;
  refresh?: boolean;
}

/**
 * 首页数据获取：mock 与真实请求是两条显式隔离的路径。
 * - USE_MOCK=false（交付默认）：只走 wx.request，真实路径不读取任何 mock 文件数据。
 * - USE_MOCK=true：只返回 core/mock-home.ts 的本地 fixture，不发网络请求；
 *   为避免同步 resolve 在首帧渲染前就完成、实际只剩 3 态，mock 分支保留 600ms
 *   确定性演示延迟，让首屏骨架稳定可见。真实 wx.request 分支不受该延迟影响。
 */
/** mock 分支的确定性演示延迟（毫秒），仅 mock 路径使用。 */
export const MOCK_DELAY_MS = 600;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function fetchHome(options: FetchHomeOptions = {}): Promise<HomePayload> {
  const scenario = options.scenario || 'default';
  if (USE_MOCK) {
    await delay(MOCK_DELAY_MS);
    return normalizeHome(scenario === 'empty' ? loadMockHomeEmpty() : loadMockHome());
  }
  const url = buildHomeUrl(scenario, Boolean(options.refresh));
  const res = await request<unknown>(url, config.requestTimeoutMs);
  return normalizeHome(res.data);
}
