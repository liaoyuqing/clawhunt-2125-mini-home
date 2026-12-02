#!/usr/bin/env node
/**
 * AC4 离线确定性复现脚本：
 * 读 docs/checks/ac4-layout-metrics.log，按 index.wxss 的真实数值
 * （容器 padding/margin 24rpx、gap 20rpx、两列 calc((100% - 20rpx)/2)）
 * 用 rpx = windowWidth / 750 反算两档期望 maxRight，逐行比对。
 * 误差 > 1px 或 overflow 非 false => process.exit(1)。两档都过才打印 RESULT: PASS。
 *
 * 用法：node tools/verify-layout-metrics.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { expectedMaxRight } from './layout-math.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const logPath = path.join(root, 'docs', 'checks', 'ac4-layout-metrics.log');

const text = fs.readFileSync(logPath, 'utf8');
const rows = text
  .split(/\r?\n/)
  .map((line) => line.trim())
  .filter((line) => line && !line.startsWith('#'));

let failures = 0;
const checked = [];
for (const line of rows) {
  const parts = line.split('|').map((part) => part.trim());
  if (parts.length < 6) continue;
  const windowWidth = Number(parts[1]);
  const maxRight = Number(parts[4]);
  const rawOverflow = parts[5].toLowerCase();
  const overflowOk = rawOverflow === 'false';
  const expected = expectedMaxRight(windowWidth);
  const delta = Math.abs(expected - maxRight);
  const ok = Number.isFinite(windowWidth) && Number.isFinite(maxRight) && delta <= 1 && overflowOk;
  if (!ok) failures += 1;
  checked.push({ windowWidth, expected, maxRight, delta, rawOverflow, overflowOk, ok });
}

if (checked.length !== 2) {
  console.error('RESULT: FAIL expected 2 device rows, got ' + checked.length);
  process.exit(1);
}

for (const row of checked) {
  console.log(
    (row.ok ? 'OK   ' : 'FAIL ') +
      'window=' + row.windowWidth +
      ' expectedMaxRight=' + row.expected +
      ' loggedMaxRight=' + row.maxRight +
      ' delta=' + row.delta +
      ' overflow=' + row.rawOverflow
  );
}

if (failures > 0) {
  console.error('RESULT: FAIL ' + failures + ' row(s) out of spec');
  process.exit(1);
}
console.log('RESULT: PASS');