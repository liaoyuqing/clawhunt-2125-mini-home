import { afterEach, describe, expect, it } from 'vitest';
import { API_BASE_OVERRIDE_ENABLED, resolveApiBase } from '../miniprogram/config';

const g = globalThis as unknown as { wx?: { getStorageSync?: (k: string) => unknown } };
const original = g.wx;

afterEach(() => {
  g.wx = original;
});

describe('接口基址覆盖开关（安全边界）', () => {
  it('默认构建关闭本地存储覆盖', () => {
    expect(API_BASE_OVERRIDE_ENABLED).toBe(false);
  });

  it('关闭时即使存储里有值也不生效，仍退化同源 /api', () => {
    g.wx = { getStorageSync: () => 'https://attacker.example' };
    expect(resolveApiBase()).toBe('/api');
  });

  it('存储为空时同样退化 /api，不抛错', () => {
    g.wx = { getStorageSync: () => '' };
    expect(resolveApiBase()).toBe('/api');
  });
});