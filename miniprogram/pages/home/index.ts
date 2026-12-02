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
  hasBanners: boolean;
  hasEntries: boolean;
  hasResources: boolean;
  hasEvents: boolean;
  verified: boolean;
}

interface HomePageCustom {
  _state: HomeState;
  scenario: Scenario;
  applyState: () => void;
  load: (refresh: boolean) => void;
  go: (path: string) => void;
  showVerifyPrompt: () => void;
  onLoad: (query: Record<string, string | undefined>) => void;
  onShow: () => void;
  onPullDownRefresh: () => void;
  onSearchTap: () => void;
  onBannerTap: (event: WechatMiniprogram.CustomEvent) => void;
  onEntryTap: (event: WechatMiniprogram.CustomEvent) => Promise<void>;
  onEventTap: (event: WechatMiniprogram.BaseEvent) => void;
  onViewAllResources: () => void;
  onRetry: () => void;
  onShareAppMessage: () => { title: string; path: string };
  onShareTimeline: () => { title: string };
}

const app = getApp<IAppOption>();

const initialData: HomePageData = {
  phase: 'idle',
  errorText: '',
  bannerInterval: config.bannerIntervalMs,
  banners: [],
  entries: [],
  resources: [],
  events: [],
  statsText: { resources: '0', members: '0' },
  hasBanners: false,
  hasEntries: false,
  hasResources: false,
  hasEvents: false,
  verified: false,
};

Page<HomePageData, HomePageCustom>({
  data: initialData,
  _state: createInitialState(),
  scenario: 'default',

  onLoad(query: Record<string, string | undefined>) {
    this.scenario = resolveScenario(query && query.scenario);
    this._state = createInitialState();
    this.applyState();
    // 首屏唯一一次 /api/mini/home 请求；onShow 不再拉取，避免切 tab 回来重复请求。
    this.load(false);
  },

  onShow() {
    // 故意留空：返回首页时复用内存中的 sections，不重复请求。
  },

  onPullDownRefresh() {
    this.load(true);
  },

  applyState() {
    const state = this._state;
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

  load(refresh: boolean) {
    const next = startLoading(this._state, refresh);
    if (next === this._state) return; // 单飞：加载中重复调用不再发请求
    this._state = next;
    this.applyState();
    console.info('[home] GET ' + buildHomeUrl(this.scenario, refresh) + ' requestCount=' + next.requestCount);
    fetchHome({ scenario: this.scenario, refresh })
      .then((payload) => {
        this._state = loadSucceeded(this._state, payload);
        this.applyState();
      })
      .catch((error: Error) => {
        this._state = loadFailed(this._state, error.message);
        this.applyState();
      })
      .then(() => {
        wx.stopPullDownRefresh();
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

  onSearchTap() {
    app.globalData.pendingSearchFocus = true;
    wx.switchTab({ url: '/pages/opportunity/index' });
  },

  onBannerTap(event: WechatMiniprogram.CustomEvent) {
    const index = event && event.detail && typeof event.detail.index === 'number' ? event.detail.index : 0;
    const banner = this.data.banners[index];
    if (banner) this.go(banner.target_path);
  },

  async onEntryTap(event: WechatMiniprogram.CustomEvent) {
    const id = (event && event.currentTarget && (event.currentTarget.dataset as { id?: string }).id) || '';
    const entry = this.data.entries.find((item) => item.id === id);
    if (!entry || !entry.id) return;
    // 认证专属入口：点击前调用 ensureVerified 再决定是否放行。
    const verified = entry.visible_to === 'verified' ? await ensureVerified() : false;
    const access = checkEntryAccess(entry, { verified });
    if (access.needsVerification) {
      this.showVerifyPrompt();
      return;
    }
    this.go(entry.path);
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
    this.load(false);
  },

  onShareAppMessage() {
    return { title: config.shareTitle, path: '/pages/home/index' };
  },

  onShareTimeline() {
    return { title: config.shareTitle };
  },
});
