import { config } from '../config';
import { normalizeHome } from '../core/home';
import type { HomePayload } from '../core/types';
import { buildHomeUrl } from '../core/scenario';
import type { Scenario } from '../core/scenario';
import { request } from '../utils/request';

export interface FetchHomeOptions {
  scenario?: Scenario;
  refresh?: boolean;
}

export async function fetchHome(options: FetchHomeOptions = {}): Promise<HomePayload> {
  const scenario = options.scenario || 'default';
  const url = buildHomeUrl(scenario, Boolean(options.refresh));
  const res = await request<unknown>(url, config.requestTimeoutMs);
  return normalizeHome(res.data);
}
