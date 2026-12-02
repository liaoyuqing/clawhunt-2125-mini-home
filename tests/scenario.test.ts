import { describe, expect, it } from 'vitest';
import { config } from '../miniprogram/config';
import { buildHomeUrl, homePath, resolveScenario } from '../miniprogram/core/scenario';
import { LIMITS } from '../miniprogram/core/home';

describe('入口参数与接口地址', () => {
  it('scenario 只识别 error / empty，其余回落 default', () => {
    expect(resolveScenario('error')).toBe('error');
    expect(resolveScenario('empty')).toBe('empty');
    expect(resolveScenario('loading')).toBe('default');
    expect(resolveScenario(undefined)).toBe('default');
  });

  it('未注入 API_BASE 时退化同源 /api，首屏请求为 GET /api/mini/home', () => {
    expect(buildHomeUrl('default', false)).toBe('/api/mini/home');
  });

  it('下拉刷新追加 refresh=1', () => {
    expect(buildHomeUrl('default', true)).toBe('/api/mini/home?refresh=1');
  });

  it('API_BASE 注入后只替换基址，路径仍是 /mini/home', () => {
    expect(homePath('error')).toBe('/mini/home-error');
    expect(homePath('empty')).toBe('/mini/home-empty');
    expect(homePath('default')).toBe('/mini/home');
  });

  it('轮播间隔 4 秒、每行 4 个入口、分享标题固定', () => {
    expect(config.bannerIntervalMs).toBe(4000);
    expect(LIMITS.entriesPerRow).toBe(4);
    expect(config.shareTitle).toBe('会员空间平台 · 资源与活动');
  });
});
