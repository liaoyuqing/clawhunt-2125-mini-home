/**
 * AC4 布局度量公式（与 tools/verify-layout-metrics.mjs、tests/layout-math.test.ts 共用同一套实现）。
 *
 * 首页推荐区容器在 index.wxss 中：
 *   .section  { margin: 28rpx 24rpx 0; }        // 左右各 24rpx
 *   .resource-grid { display: flex; flex-wrap: wrap; gap: 20rpx; }
 *   .resource { width: calc((100% - 20rpx) / 2); }
 *
 * 资源卡 2 列，第二列右边界 = 窗口宽 - 24rpx。
 * rpx 换算 1rpx = windowWidth / 750；开发者工具对亚像素向下取整，故边距取 Math.floor。
 * 因此期望 maxRight = windowWidth - Math.floor(24 * windowWidth / 750)。
 * 375 -> 375 - 12 = 363；430 -> 430 - 13 = 417。
 */
export function expectedMaxRight(windowWidth) {
  return windowWidth - Math.floor((24 * windowWidth) / 750);
}

/** 容器内两列各自的期望右边界，供需要逐列核对时使用。 */
export function expectedColumnRights(windowWidth) {
  const margin = Math.floor((24 * windowWidth) / 750);
  const gap = Math.floor((20 * windowWidth) / 750);
  const inner = windowWidth - margin * 2;
  const columnWidth = Math.floor((inner - gap) / 2);
  return [margin + columnWidth, margin + columnWidth + gap + columnWidth];
}
