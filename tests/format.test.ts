import { describe, expect, it } from 'vitest';
import {
  formatCount,
  formatEventStartAt,
  formatPublishedAt,
  remainingSeatsText,
  seatFillPercent,
} from '../miniprogram/core/format';

describe('format', () => {
  it('活动开始时间格式为 M月D日 HH:mm', () => {
    const text = formatEventStartAt('2026-12-18T14:00:00+08:00');
    expect(text).toMatch(/^12月18日 \d{2}:\d{2}$/);
  });

  it('非法时间回落为「时间待定」', () => {
    expect(formatEventStartAt('not-a-date')).toBe('时间待定');
    expect(formatEventStartAt('')).toBe('时间待定');
  });

  it('剩余名额文案：有总名额时带分母', () => {
    expect(remainingSeatsText(18, 60)).toBe('余 18 / 60 席');
    expect(remainingSeatsText(5, 0)).toBe('余 5 席');
  });

  it('报名进度按已报名占比计算（60 席剩 18 席 => 70%）', () => {
    expect(seatFillPercent(18, 60)).toBe(70);
    expect(seatFillPercent(60, 60)).toBe(0);
    expect(seatFillPercent(0, 60)).toBe(100);
    expect(seatFillPercent(1, 0)).toBe(0);
  });

  it('大数字压缩为「万」并去掉多余的 .0', () => {
    expect(formatCount(128)).toBe('128');
    expect(formatCount(12800)).toBe('1.3万');
    expect(formatCount(20000)).toBe('2万');
  });

  it('资源发布日期为 MM-DD', () => {
    expect(formatPublishedAt('2026-11-28T10:00:00+08:00')).toMatch(/^11-2[78]$/);
    expect(formatPublishedAt('bad')).toBe('');
  });
});
