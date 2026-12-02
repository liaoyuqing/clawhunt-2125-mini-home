/**
 * 运行时配置。
 *
 * 当前工单范围内后端接口尚未就绪，`apiOrigin` 指向仓库内的静态 mock 接口
 * （`api/mini/home` 等文件由静态站点直接返回 JSON），页面仍走真实的
 * wx.request，因此开发者工具 Network 面板可以观察到请求次数与状态码。
 * 后端就绪后只需把 `apiOrigin` 改成真实网关地址、并把 `mock` 置为 false。
 */
export interface AppConfig {
  apiOrigin: string;
  endpoints: {
    home: string;
    homeEmpty: string;
    homeError: string;
  };
  assetOrigin: string;
  bannerIntervalMs: number;
  requestTimeoutMs: number;
  shareTitle: string;
  entryIconColor: string;
}

export const config: AppConfig = {
  apiOrigin: 'https://liaoyuqing.github.io/clawhunt-2125-mini-home',
  // 静态资源（轮播图/封面）随仓库一起部署，路径以 miniprogram 子目录为根。
  assetOrigin: 'https://liaoyuqing.github.io/clawhunt-2125-mini-home/miniprogram',
  endpoints: {
    home: '/api/mini/home',
    homeEmpty: '/api/mini/home-empty',
    homeError: '/api/mini/home-error',
  },
  bannerIntervalMs: 4000,
  requestTimeoutMs: 8000,
  shareTitle: '会员空间平台 · 资源与活动',
  entryIconColor: '#0f5bd8',
};

/**
 * 静态资源（轮播图 / 资源封面 / 活动封面）解析。
 * 交付环境把图片随仓库部署到静态站点，故以 `/assets/` 开头的相对路径统一补上 assetOrigin；
 * 接入真实 CDN 时只改 assetOrigin。
 */
export function resolveAsset(path: string): string {
  if (!path) return '';
  if (path.charAt(0) !== '/') return path;
  return config.assetOrigin + path;
}
