import { config } from '../config';

export type Scenario = 'default' | 'error' | 'empty';

/** 页面入口参数 ?scenario=error/empty 用于验收时复现接口失败与推荐区为空两种状态。 */
export function resolveScenario(value: unknown): Scenario {
  if (value === 'error') return 'error';
  if (value === 'empty') return 'empty';
  return 'default';
}

/** 三种状态分别读取仓库内的静态 mock 接口文件。 */
export function homePath(scenario: Scenario): string {
  if (scenario === 'error') return config.endpoints.homeError;
  if (scenario === 'empty') return config.endpoints.homeEmpty;
  return config.endpoints.home;
}

/** 首屏 GET /api/mini/home；下拉刷新时追加 refresh=1。 */
export function buildHomeUrl(scenario: Scenario, refresh: boolean): string {
  const url = config.apiOrigin + homePath(scenario);
  return refresh ? url + '?refresh=1' : url;
}
