import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { mockHomeEmptyPayload, mockHomePayload } from '../miniprogram/core/mock-home';

function readMock(file: string) {
  return JSON.parse(readFileSync(resolve(__dirname, '..', 'api', 'mini', file), 'utf8'));
}

describe('仓库内静态 mock 接口与代码内 fixture 一致', () => {
  it('api/mini/home 内容与 mockHomePayload 完全相同', () => {
    expect(readMock('home')).toEqual(mockHomePayload);
  });

  it('api/mini/home-empty 只把两个推荐区置空', () => {
    expect(readMock('home-empty')).toEqual(mockHomeEmptyPayload);
    expect(readMock('home-empty').resources).toHaveLength(0);
    expect(readMock('home-empty').events).toHaveLength(0);
    expect(readMock('home-empty').entries).toHaveLength(8);
  });

  it('mock 数据满足需求约束：入口 8 个且 2 个仅认证、资源 6 条、活动 3 条', () => {
    const home = readMock('home');
    expect(home.entries).toHaveLength(8);
    expect(home.entries.filter((e: { visible_to: string }) => e.visible_to === 'verified')).toHaveLength(2);
    expect(home.resources.length).toBeLessThanOrEqual(6);
    expect(home.events.length).toBeLessThanOrEqual(3);
    expect(home.banners.length).toBeGreaterThanOrEqual(1);
  });
});
