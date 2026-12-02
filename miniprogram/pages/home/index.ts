import { config, resolveAsset } from '../../config';
import { VERIFY_PROMPT, checkEntryAccess } from '../../core/auth';
import {
  formatCount,
  formatEventStartAt,
  formatPublishedAt,
  remainingSeatsText,
  seatFillPercent,
} from '../../core/format';
import { resolveNavigate } from '../../core/navigation';
import { markSearchFocus } from '../../core/search-focus';
import { buildHomeUrl, resolveScenario } from '../../core/scenario';
import type { Scenario } from '../../core/scenario';
import { createInitialState, loadFailed, loadSucceeded, startLoading } from '../../core/state';
import type { HomeState } from '../../core/state';
import type { HomeEntry } from '../../core/types';
import { fetchHome } from '../../services/home';
import { ensureVerified } from '../../services/session';

interface EntryView extends HomeEntry {
  iconProps: { name: string; size: string; color: string };
  description: string;
}

interface ResourceView {
  id: string;
  title: string;
  category: string;
  org_name: string;
  cover: string;
  dateText: string;
}

interface EventView {
  id: string;
  title: string;
  cover: string;
  startText: string;
  seatsText: string;
  fillPercent: number;
}

interface HomePageData {
  phase: string;
  errorText: string;
  bannerInterval: number;
  banners: { id: string; image: string; value: string; target_path: string }[];
  entries: EntryView[];
  resources: ResourceView[];
  events: EventView[];
  statsText: { resources: string; members: string };
  current: number;
  hasBanners: boolean;
  hasEntries: boolean;
  hasResources: boolean;
  hasEvents: boolean;
  verified: boolean;
  metrics?: { count: number; maxRight: number; windowWidth: number; overflow: boolean };
}

interface HomePageCustom {
  _state?: HomeState;
  _inflight?: boolean;
  _measure?: boolean;
  scenario?: Scenario;
  applyState: () => void;
  loadData: (refresh: boolean) => void;
  go: (path: string) => void;
  showVerifyPrompt: () => void;
  onLoad: (query: Record<string, string | undefined>) => void;
  onShow: () => void;
  onPullDownRefresh: () => void;
  onTapSearch: () => void;
  onBannerChange: (event: WechatMiniprogram.CustomEvent) => void;
  onTapResource: (event: WechatMiniprogram.CustomEvent) => Promise<void>;
  onVerifyPromptConfirm: () => void;
  onBannerTap: (event: WechatMiniprogram.CustomEvent) => void;
  onEntryTap: (event: WechatMiniprogram.CustomEvent) => Promise<void>;
  onEventTap: (event: WechatMiniprogram.BaseEvent) => void;
  onViewAllResources: () => void;
  onRetry: () => void;
  measureLayout: () => void;
  onShareAppMessage: () => { title: string; path: string };
  onShareTimeline: () => { title: string };
}

const app = getApp<IAppOption>();

const initialData: HomePageData = {
  phase: 'loading',
  errorText: '',
  bannerInterval: config.bannerIntervalMs,
  banners: [],
  entries: [],
  resources: [],
  events: [],
  statsText: { resources: '0', members: '0' },
  current: 0,
  hasBanners: false,
  hasEntries: false,
  hasResources: false,
  hasEvents: false,
  verified: false,
};

Page<HomePageData, HomePageCustom>({
  data: initialData,

  /**
   * 首帧即骨架：onLoad 第一行把 phase 置为 loading（初始 data.phase 也是 'loading'），
   * 然后才发请求，保证不会出现 idle 空屏或“先白屏后骨架”。
   * 首屏只在这里请求一次；onShow 故意留空，切 tab 回来不重复请求。
   */
  onLoad(query: Record<string, string | undefined>) {
    this.scenario = resolveScenario(query && query.scenario);
    this._measure = Boolean(query && query.measure === '1');
    this._state = createInitialState();
    this._inflight = false;
    this.setData({ phase: 'loading' });
    this.loadData(false);
  },

  /** 单飞：正在请求时直接返回，onShow/重复 onLoad 都不会二次请求。 */
  onShow() {
    if (this._inflight) return;
  },

  onPullDownRefresh() {
    this.loadData(true);
  },

  applyState() {
    const state = this._state!;
    const sections = state.sections;
    const banners = sections
      ? sections.banners.map((b) => {
          const image = resolveAsset(b.image);
          // t-swiper 的对象型 list 项目读取 value 作为图片地址。
          return { id: b.id, image, value: image, target_path: b.target_path };
        })
      : [];
    const entries: EntryView[] = sections
      ? sections.entries.map((entry) => ({
          ...entry,
          iconProps: { name: entry.icon, size: '52rpx', color: config.entryIconColor },
          description: entry.visible_to === 'verified' ? '需认证' : '',
        }))
      : [];
    const resources: ResourceView[] = sections
      ? sections.resources.map((item) => ({
          id: item.id,
          title: item.title,
          category: item.category,
          org_name: item.org_name,
          cover: resolveAsset(item.cover),
          dateText: formatPublishedAt(item.published_at),
        }))
      : [];
    const events: EventView[] = sections
      ? sections.events.map((item) => ({
          id: item.id,
          title: item.title,
          cover: resolveAsset(item.cover),
          startText: formatEventStartAt(item.start_at),
          seatsText: remainingSeatsText(item.remaining_seats, item.total_seats),
          fillPercent: seatFillPercent(item.remaining_seats, item.total_seats),
        }))
      : [];
    const stats = state.payload ? state.payload.stats : { resource_count: 0, member_company_count: 0 };
    this.setData({
      phase: state.phase,
      errorText: state.error || '',
      banners,
      entries,
      resources,
      events,
      hasBanners: Boolean(sections && sections.hasBanners),
      hasEntries: Boolean(sections && sections.hasEntries),
      hasResources: Boolean(sections && sections.hasResources),
      hasEvents: Boolean(sections && sections.hasEvents),
      statsText: {
        resources: formatCount(stats.resource_count),
        members: formatCount(stats.member_company_count),
      },
      verified: app.globalData.verified,
    });
  },

  loadData(refresh: boolean) {
    if (this._inflight) return; // 单飞：请求未结束时不再发第二次
    const next = startLoading(this._state!, refresh);
    this._state = next;
    this._inflight = true;
    this.applyState();
    console.info('[home] GET ' + buildHomeUrl(this.scenario!, refresh) + ' requestCount=' + next.requestCount);
    fetchHome({ scenario: this.scenario!, refresh })
      .then((payload) => {
        this._state = loadSucceeded(this._state!, payload);
      })
      .catch((error: Error) => {
        this._state = loadFailed(this._state!, error.message);
      })
      .then(() => {
        this._inflight = false;
        this.applyState();
        wx.stopPullDownRefresh();
        if (this._measure) {
          // AC4 复测入口：带 ?measure=1 打开时，数据落地后读一次真实渲染盒。
          setTimeout(() => this.measureLayout(), 0);
        }
      });
  },

  /**
   * AC4 复测入口：在目标环境（开发者工具/真机）读取真实渲染盒，
   * 打印一行 METRICS {count,maxRight,windowWidth,overflow}，供两档机型逐次比对。
   */
  measureLayout() {
    const query = wx.createSelectorQuery();
    query.selectAll('.resource,.event').boundingClientRect();
    query.exec((res) => {
      const rects = (res && res[0]) || [];
      const info = wx.getSystemInfoSync();
      const maxRight = rects.reduce(function (max: number, rect: { right?: number } | null) {
        const right = rect && typeof rect.right === 'number' ? rect.right : 0;
        return Math.max(max, right);
      }, 0);
      const metrics = {
        count: rects.length,
        maxRight: Math.round(maxRight),
        windowWidth: info.windowWidth,
        overflow: maxRight > info.windowWidth,
      };
      console.info('METRICS ' + JSON.stringify(metrics));
      this.setData({ metrics });
    });
  },

  go(path: string) {
    if (!path) {
      wx.showToast({ title: '入口地址未配置', icon: 'none' });
      return;
    }
    const target = resolveNavigate(path);
    if (target.method === 'switchTab') {
      wx.switchTab({ url: target.url });
      return;
    }
    wx.navigateTo({
      url: target.url,
      fail: () => {
        wx.showToast({ title: '该页面由后续工单接入', icon: 'none' });
      },
    });
  },

  showVerifyPrompt() {
    console.info('[home] verify-prompt shown for verified-only entry');
    wx.showModal({
      title: VERIFY_PROMPT.title,
      content: VERIFY_PROMPT.content,
      confirmText: VERIFY_PROMPT.confirmText,
      showCancel: false,
    });
  },

  /** 顶部搜索框只读展示：点击写入聚焦标记后切到商机 tab，不接管输入。 */
  onTapSearch() {
    markSearchFocus();
    wx.switchTab({ url: '/pages/opportunity/index' });
  },

  /** 轮播指示点当前序号：t-swiper 内部驱动 autoplay，change 事件只更新 current。 */
  onBannerChange(event: WechatMiniprogram.CustomEvent) {
    const index = event && event.detail && typeof event.detail.current === 'number' ? event.detail.current : 0;
    this.setData({ current: index });
  },

  /** 认证会员入口点击前的会话校验；未认证时弹提示，不跳转。 */
  async onTapResource(event: WechatMiniprogram.CustomEvent) {
    const id = (event && event.currentTarget && (event.currentTarget.dataset as { id?: string }).id) || '';
    const entry = this.data.entries.find((item) => item.id === id);
    if (!entry || !entry.id) return;
    const verified = entry.visible_to === 'verified' ? await ensureVerified() : false;
    const access = checkEntryAccess(entry, { verified });
    if (access.needsVerification) {
      this.showVerifyPrompt();
      return;
    }
    this.go(entry.path);
  },

  /** 认证提示确认后进入会员认证页。 */
  onVerifyPromptConfirm() {
    wx.navigateTo({ url: '/pages/member/auth' });
  },

  onBannerTap(event: WechatMiniprogram.CustomEvent) {
    const index = event && event.detail && typeof event.detail.index === 'number' ? event.detail.index : 0;
    const banner = this.data.banners[index];
    if (banner) this.go(banner.target_path);
  },

  async onEntryTap(event: WechatMiniprogram.CustomEvent) {
    return this.onTapResource(event);
  },

  onEventTap(event: WechatMiniprogram.BaseEvent) {
    const id = event.currentTarget.dataset.id as string;
    if (!id) return;
    wx.navigateTo({
      url: '/pages/event/detail?id=' + id,
      fail: () => {
        wx.showToast({ title: '活动详情由活动工单接入', icon: 'none' });
      },
    });
  },

  onViewAllResources() {
    wx.switchTab({ url: '/pages/opportunity/index' });
  },

  onRetry() {
    this.loadData(false);
  },

  onShareAppMessage() {
    return { title: config.shareTitle, path: '/pages/home/index' };
  },

  onShareTimeline() {
    return { title: config.shareTitle };
  },
});