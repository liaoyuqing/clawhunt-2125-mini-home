import { describe, expect, it } from 'vitest';
import { createInitialState, loadFailed, loadSucceeded, startLoading } from '../miniprogram/core/state';
import { mockHomePayload } from '../miniprogram/core/mock-home';

describe('首页状态机', () => {
  it('初始为 idle 且请求计数为 0', () => {
    const state = createInitialState();
    expect(state.phase).toBe('idle');
    expect(state.requestCount).toBe(0);
  });

  it('开始加载进入 loading，请求计数 +1', () => {
    const state = startLoading(createInitialState(), false);
    expect(state.phase).toBe('loading');
    expect(state.requestCount).toBe(1);
    expect(state.lastRefresh).toBe(false);
  });

  it('加载中重复调用被单飞拦截：请求计数仍为 1（首屏只发一次）', () => {
    const first = startLoading(createInitialState(), false);
    const second = startLoading(first, false);
    const third = startLoading(second, false);
    expect(second).toBe(first);
    expect(third.requestCount).toBe(1);
  });

  it('成功进入 ready 并生成 sections', () => {
    const state = loadSucceeded(startLoading(createInitialState()), mockHomePayload);
    expect(state.phase).toBe('ready');
    expect(state.sections?.hasResources).toBe(true);
    expect(state.error).toBeNull();
  });

  it('失败进入 error 并带错误文案', () => {
    const state = loadFailed(startLoading(createInitialState()), 'HTTP 404');
    expect(state.phase).toBe('error');
    expect(state.error).toBe('HTTP 404');
  });

  it('失败后重试：请求计数累加到 2', () => {
    const failed = loadFailed(startLoading(createInitialState()), 'request:fail');
    const retried = startLoading(failed, false);
    expect(retried.phase).toBe('loading');
    expect(retried.requestCount).toBe(2);
    expect(retried.error).toBeNull();
  });

  it('下拉刷新会记录 refresh 标记', () => {
    const state = startLoading(loadSucceeded(startLoading(createInitialState()), mockHomePayload), true);
    expect(state.lastRefresh).toBe(true);
    expect(state.requestCount).toBe(2);
  });
});
