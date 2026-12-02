import { afterEach, describe, expect, it } from 'vitest';
import { resolveApiBase } from '../miniprogram/config';

const g = globalThis as unknown as { wx?: { getStorageSync?: (k: string) => unknown } };
const original = g.wx;

afterEach(() => {
  g.wx = original;
});

describe('接口基址只认配置，不读本地存储（安全边界）', () => {
  it('未注入时恒为同源 /api', () => {
    expect(resolveApiBase()).toBe('/api');
  });

  it('设备存储里写入基址也不生效', () => {
    g.wx = { getStorageSync: () => 'https://attacker.example' };
    expect(resolveApiBase()).toBe('/api');
  });

  it('存储读取抛错时同样退化 /api', () => {
    g.wx = { getStorageSync: () => { throw new Error('denied'); } };
    expect(resolveApiBase()).toBe('/api');
  });
});