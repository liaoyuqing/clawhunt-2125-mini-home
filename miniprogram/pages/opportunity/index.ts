import { consumeSearchFocus } from '../../core/search-focus';
import { filterOpportunities } from '../../core/opportunity';
import type { OpportunityItem } from '../../core/opportunity';
import { mockOpportunities } from '../../core/mock-opportunities';

interface OpportunityData {
  keyword: string;
  searchFocus: boolean;
  list: OpportunityItem[];
  total: number;
  empty: boolean;
}

Page<OpportunityData, { onKeyword: (e: WechatMiniprogram.Input) => void; onClear: () => void }>({
  data: {
    keyword: '',
    searchFocus: false,
    list: mockOpportunities,
    total: mockOpportunities.length,
    empty: false,
  },

  onShow() {
    if (consumeSearchFocus()) {
      // 从首页搜索框切过来时，下一帧自动聚焦资源搜索
      setTimeout(() => this.setData({ searchFocus: true }), 0);
    }
  },

  onKeyword(event: WechatMiniprogram.Input) {
    const keyword = event.detail.value || '';
    const list = filterOpportunities(mockOpportunities, keyword);
    this.setData({ keyword, list, empty: list.length === 0 });
  },

  onClear() {
    this.setData({ keyword: '', list: mockOpportunities, empty: false, searchFocus: true });
  },
});
