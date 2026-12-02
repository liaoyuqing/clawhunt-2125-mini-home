/**
 * 运行时配置：接口基址只从配置读取，代码里不硬编码任何公开托管地址。
 *
 * 解析优先级（见 resolveApiBase）：
 *   1. wx.getStorageSync('API_BASE')     本地/运维下发的运行时配置
 *   2. 编译期常量 __API_BASE__            构建脚本或运维注入
 *   3. 同源相对路径 '/api'                两者都没有时的退化值（不指向任何公开静态托管）
 *
 * 真实部署由运维注入 API_BASE；GitHub Pages 地址只出现在 docs/ 与 tools/demo-config.ts
 * 的演示构建变体里，交付默认配置不指向它。
 */
declare const __API_BASE__: string | undefined;
declare const __ALLOW_API_BASE_OVERRIDE__: boolean | undefined;

export const API_BASE_STORAGE_KEY = 'API_BASE';

/**
 * 本地存储覆盖开关：默认关闭，只有调试/演示构建显式注入
 * __ALLOW_API_BASE_OVERRIDE__ = true 时才读 wx.getStorageSync('API_BASE')。
 * 生产包不带该常量，即使设备存储里被写入了值也不会生效。
 */
export const API_BASE_OVERRIDE_ENABLED: boolean = (() => {
  try {
    return typeof __ALLOW_API_BASE_OVERRIDE__ !== 'undefined' && __ALLOW_API_BASE_OVERRIDE__ === true;
  } catch (error) {
    return false;
  }
})();

/** 从调试存储 / 编译期注入 / 同源相对路径三级取值，永不返回公开托管域名。 */
export function resolveApiBase(): string {
  let stored = '';
  try {
    if (API_BASE_OVERRIDE_ENABLED && typeof wx !== 'undefined' && typeof wx.getStorageSync === 'function') {
      const value = wx.getStorageSync(API_BASE_STORAGE_KEY);
      if (typeof value === 'string') stored = value.trim();
    }
  } catch (error) {
    stored = '';
  }
  if (stored) return trimSlash(stored);
  let compiled = '';
  try {
    if (typeof __API_BASE__ === 'string') compiled = __API_BASE__.trim();
  } catch (error) {
    compiled = '';
  }
  if (compiled) return trimSlash(compiled);
  return '/api';
}

function trimSlash(value: string): string {
  return value.replace(/\/+$/, '');
}

export const endpoints = {
  home: '/mini/home',
  homeEmpty: '/mini/home-empty',
  homeError: '/mini/home-error',
} as const;

/** mock 与真实请求的静态开关：默认 false，只有显式打开才会走 core/mock-home.ts。 */
export const USE_MOCK = false;

export const config = {
  bannerIntervalMs: 4000,
  requestTimeoutMs: 8000,
  shareTitle: '会员空间平台 · 资源与活动',
  entryIconColor: '#0f5bd8',
  endpoints,
  get apiBase(): string {
    return resolveApiBase();
  },
  get apiOrigin(): string {
    return resolveApiBase();
  },
};

/** 图片随小程序包一起交付（/assets/... 相对包根），无需外部托管。 */
export function resolveAsset(path: string): string {
  return path || '';
}
