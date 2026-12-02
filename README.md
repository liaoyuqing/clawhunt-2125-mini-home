# clawhunt-2125-mini-home

会员空间平台微信小程序 · 首页（pages/home/index）：顶部搜索框、轮播 banners、入口格、推荐资源、推荐活动、数据条。

## 技术栈

- 微信原生小程序 + TypeScript 编译（project.config.json 的 `setting.useCompilerPlugins = ["typescript"]`）
- TDesign 小程序组件（tdesign-miniprogram 1.18.0，已构建到 `miniprogram/miniprogram_npm/`）
- 单元测试 vitest 5，类型检查 tsc 5.9

## 本地运行

```bash
npm install
# 用微信开发者工具导入本目录（miniprogramRoot = miniprogram/），或：
# 已构建好 miniprogram_npm，无需再 build npm；若删除请执行 npm i 后在工具里「构建 npm」。
npm run typecheck   # tsc -p tsconfig.json --noEmit
npm run test        # vitest run
```

## 接口与 mock

本单后端接口未就绪，页面仍走真实 `wx.request`，接口指向仓库内静态 JSON（GitHub Pages 托管），便于在开发者工具 Network 面板观察请求次数：

- `GET {apiOrigin}/api/mini/home`：首屏唯一一次请求（下拉刷新追加 `?refresh=1`）
- `POST`/`GET` 之外的失败态与空态通过页面参数 `?scenario=error` / `?scenario=empty` 指向 `api/mini/home-error`（404）与 `api/mini/home-empty`（推荐区为空）

后端就绪后：改 `miniprogram/config.ts` 的 `apiOrigin` 与 `endpoints`，并把 `api/` 目录删除即可；`services/home.ts` 是唯一对接点。

## 验收对照（截图见 docs/evidence/）

| AC | 内容 | 证据 |
|----|------|------|
| AC1 | 加载中 / 正常 / 接口失败 / 推荐区为空 四态 | ac1-loading.jpg、ac1-normal-15promax.jpg、ac1-error.jpg、ac1-empty.jpg、ac1-empty-scrolled.jpg |
| AC2 | 未认证点击仅认证会员入口出现提示 | ac2-verify-prompt.jpg + tests/auth.test.ts |
| AC3 | 首屏只发 1 次 /api/mini/home | docs/checks/ac3-network.log（命中数=1）+ docs/checks/ac-states.log + tests/state.test.ts 单飞用例 |
| AC4 | iPhone SE 与 15 Pro Max 无溢出 | ac1-normal-se.jpg、ac4-cards-se.jpg、ac4-events-se.jpg、ac1-normal-15promax.jpg、ac4-cards-15promax.jpg、ac4-events-15promax.jpg |

## 目录

- `miniprogram/pages/home/`：首页页面（wxml/wxss/ts/json）
- `miniprogram/components/home-skeleton/`：加载中 skeleton（home 预设）
- `miniprogram/core/`：状态机、归一化、认证判定、导航、格式化
- `miniprogram/services/`：请求与会话（接口对接点）
- `miniprogram/mock/`：代码内 fixture
- `api/mini/`：静态 mock 接口 JSON（GitHub Pages 直接返回）
- `tests/`：vitest 单测（8 suites / 44 tests）
- `docs/evidence/`：验收截图；`docs/checks/`：测试与网络证据日志
