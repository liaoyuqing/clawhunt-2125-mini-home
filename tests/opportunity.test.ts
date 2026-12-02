import { describe, expect, it } from 'vitest';
import { filterOpportunities } from '../miniprogram/core/opportunity';
import { mockOpportunities } from '../miniprogram/core/mock-opportunities';

describe('商机搜索', () => {
  it('空关键词返回全部 5 条', () => {
    expect(filterOpportunities(mockOpportunities, '   ')).toHaveLength(5);
  });

  it('按行业命中', () => {
    expect(filterOpportunities(mockOpportunities, '供应链').map((i) => i.id)).toEqual(['op-02']);
  });

  it('按区域与预算命中', () => {
    expect(filterOpportunities(mockOpportunities, '华东').map((i) => i.id)).toEqual(['op-01']);
    expect(filterOpportunities(mockOpportunities, '面议').map((i) => i.id)).toEqual(['op-05']);
  });

  it('无匹配返回空数组', () => {
    expect(filterOpportunities(mockOpportunities, '不存在的关键词')).toEqual([]);
  });
});
