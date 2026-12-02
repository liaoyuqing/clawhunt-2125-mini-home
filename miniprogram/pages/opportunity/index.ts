import { filterOpportunities } from '../../core/opportunity';
import type { OpportunityItem } from '../../core/opportunity';
import { mockOpportunities } from '../../core/mock-opportunities';

interface OpportunityData {
  keyword: string;
  focus: boolean;
  list: OpportunityItem[];
  total: number;
  empty: boolean;
}

Page<OpportunityData, { onKeyword: (e: WechatMiniprogram.Input) => void; onClear: () => void }>({
  data: {
    keyword: '',
    focus: false,
    list: mockOpportunities,
    total: mockOpportunities.length,
    empty: false,
  },

  onShow() {
    const app = getApp<IAppOption>();
    if (app.globalData.pendingSearchFocus) {
      app.globalData.pendingSearchFocus = false;
      // 从首页搜索框切过来时自动聚焦资源搜索
      this.setData({ focus: true });
      setTimeout(() => this.setData({ focus: false }), 600);
    }
  },

  onKeyword(event: WechatMiniprogram.Input) {
    const keyword = event.detail.value || '';
    const list = filterOpportunities(mockOpportunities, keyword);
    this.setData({ keyword, list, empty: list.length === 0 });
  },

  onClear() {
    this.setData({ keyword: '', list: mockOpportunities, empty: false, focus: true });
  },
});
