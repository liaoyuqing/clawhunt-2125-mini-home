/**
 * 首页顶部搜索框 → 商机 tab 搜索聚焦的跨页标记。
 * 首页只读展示搜索框，点击时写入 storage 标记；商机页 onShow 读取并清除，
 * 避免页面间直接耦合，也便于用例直接断言。
 */
export const OPPORTUNITY_FOCUS_KEY = 'OPPORTUNITY_FOCUS';
export const OPPORTUNITY_FOCUS_SEARCH = 'search';

/** 首页点击搜索框时写入聚焦标记（存储不可用时降级为不聚焦，不影响切 tab）。 */
export function markSearchFocus(): void {
  try {
    wx.setStorageSync(OPPORTUNITY_FOCUS_KEY, OPPORTUNITY_FOCUS_SEARCH);
  } catch (error) {
    // 忽略存储异常，切 tab 不受影响
  }
}

/** 商机页读取标记：命中返回 true，并立即清除（只消费一次）；未命中返回 false。 */
export function consumeSearchFocus(): boolean {
  try {
    const value = wx.getStorageSync(OPPORTUNITY_FOCUS_KEY);
    if (value === OPPORTUNITY_FOCUS_SEARCH) {
      wx.removeStorageSync(OPPORTUNITY_FOCUS_KEY);
      return true;
    }
  } catch (error) {
    // 等价于无标记
  }
  return false;
}