import { describe, expect, it } from 'vitest';
import { expectedMaxRight } from '../tools/layout-math.mjs';

describe('AC4 布局度量公式（与 tools/verify-layout-metrics.mjs 同一套实现）', () => {
  it('375 窗口期望 maxRight = 363', () => {
    expect(expectedMaxRight(375)).toBe(363);
  });

  it('430 窗口期望 maxRight = 417', () => {
    expect(expectedMaxRight(430)).toBe(417);
  });

  it('320 宽窄屏边界：期望 maxRight = 310 且不溢出窗口', () => {
    const value = expectedMaxRight(320);
    expect(value).toBe(310);
    expect(value).toBeLessThanOrEqual(320);
  });

  it('窗口越宽期望 maxRight 越大，公式单调不减', () => {
    expect(expectedMaxRight(375)).toBeLessThanOrEqual(expectedMaxRight(430));
  });
});
