import { describe, expect, it } from 'vitest';
import { resolveNavigate, TAB_PAGES } from '../miniprogram/core/navigation';

describe('resolveNavigate', () => {
  it('tabBar 页面用 switchTab，并去掉 query', () => {
    expect(resolveNavigate('/pages/opportunity/index')).toEqual({ method: 'switchTab', url: '/pages/opportunity/index' });
    expect(resolveNavigate('/pages/home/index?from=share')).toEqual({ method: 'switchTab', url: '/pages/home/index' });
  });

  it('普通页面用 navigateTo，保留 query', () => {
    expect(resolveNavigate('/pages/event/detail?id=ev-01')).toEqual({ method: 'navigateTo', url: '/pages/event/detail?id=ev-01' });
  });

  it('tabBar 页面清单与 app.json 一致（首页、商机）', () => {
    expect(TAB_PAGES).toEqual(['/pages/home/index', '/pages/opportunity/index']);
  });
});
