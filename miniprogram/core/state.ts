import { buildSections, normalizeHome } from './home';
import type { HomePayload } from './types';
import type { HomeSections } from './home';

export type HomePhase = 'idle' | 'loading' | 'ready' | 'error';

export interface HomeState {
  phase: HomePhase;
  payload: HomePayload | null;
  sections: HomeSections | null;
  error: string | null;
  requestCount: number;
  lastRefresh: boolean;
}

export function createInitialState(): HomeState {
  return {
    phase: 'idle',
    payload: null,
    sections: null,
    error: null,
    requestCount: 0,
    lastRefresh: false,
  };
}

/**
 * 进入加载态。已经在加载中时原样返回（单飞），requestCount 不增加，
 * 保证首屏 onLoad 只发一次请求，onShow 不会被重复触发。
 */
export function startLoading(state: HomeState, refresh = false): HomeState {
  if (state.phase === 'loading') return state;
  return {
    ...state,
    phase: 'loading',
    error: null,
    requestCount: state.requestCount + 1,
    lastRefresh: refresh,
  };
}

export function loadSucceeded(state: HomeState, raw: unknown): HomeState {
  const payload = normalizeHome(raw);
  return {
    ...state,
    phase: 'ready',
    payload,
    sections: buildSections(payload),
    error: null,
  };
}

export function loadFailed(state: HomeState, message: string): HomeState {
  return {
    ...state,
    phase: 'error',
    error: message || '网络异常，请稍后重试',
  };
}

export function canRetry(state: HomeState): boolean {
  return state.phase === 'error';
}
