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

  it('首屏请求固定为 GET {origin}/api/mini/home', () => {
    expect(buildHomeUrl('default', false)).toBe(config.apiOrigin + '/api/mini/home');
  });

  it('下拉刷新追加 refresh=1', () => {
    expect(buildHomeUrl('default', true)).toBe(config.apiOrigin + '/api/mini/home' + '?refresh=1');
  });

  it('验收用的失败态与空态走 mock 接口的其它静态文件', () => {
    expect(homePath('error')).toBe('/api/mini/home-error');
    expect(homePath('empty')).toBe('/api/mini/home-empty');
  });

  it('轮播间隔 4 秒、每行 4 个入口、分享标题固定', () => {
    expect(config.bannerIntervalMs).toBe(4000);
    expect(LIMITS.entriesPerRow).toBe(4);
    expect(config.shareTitle).toBe('会员空间平台 · 资源与活动');
  });
});
