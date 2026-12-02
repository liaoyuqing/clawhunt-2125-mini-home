/**
 * 演示构建变体（仅取证使用，生产入口不 import）。
 *
 * 本单接口后端未就绪，验收截图需要真实 wx.request 可命中的接口，
 * 因此取证时把编译期常量 __API_BASE__ 注入为仓库的演示静态托管地址，
 * 等价于运维注入 API_BASE。交付默认配置（miniprogram/config.ts）
 * 不指向任何公开静态托管，真实部署不使用本文件。
 */

/** 取证演示接口基址（只用于本单截图取证，不属于交付默认配置）。 */
export const DEMO_API_BASE = 'https://liaoyuqing.github.io/clawhunt-2125-mini-home/api';

/** 注入方式：构建脚本替换 __API_BASE__ 的定义，或运行时写入 wx 存储的 API_BASE。 */
export function demoApiBase(): string {
  return DEMO_API_BASE;
}
