import { describe, expect, it } from 'vitest';
import { checkEntryAccess, VERIFY_PROMPT } from '../miniprogram/core/auth';
import type { HomeEntry } from '../miniprogram/core/types';

const verifiedOnly: HomeEntry = { id: 'en-03', title: '投融资', icon: 'money', visible_to: 'verified', path: '/pages/finance/index' };
const publicEntry: HomeEntry = { id: 'en-01', title: '资源对接', icon: 'link-1', visible_to: 'all', path: '/pages/opportunity/index' };

describe('checkEntryAccess', () => {
  it('未认证会员点击仅认证入口：拦下并要求认证提示', () => {
    const access = checkEntryAccess(verifiedOnly, { verified: false });
    expect(access).toEqual({ allowed: false, needsVerification: true });
  });

  it('已认证会员点击同一入口：放行', () => {
    expect(checkEntryAccess(verifiedOnly, { verified: true })).toEqual({ allowed: true, needsVerification: false });
  });

  it('公开入口不受认证状态影响', () => {
    expect(checkEntryAccess(publicEntry, { verified: false }).allowed).toBe(true);
    expect(checkEntryAccess(publicEntry, { verified: true }).allowed).toBe(true);
  });

  it('认证提示文案固定，可被验收逐字核对', () => {
    expect(VERIFY_PROMPT.title).toBe('需要会员认证');
    expect(VERIFY_PROMPT.content).toContain('企业认证');
    expect(VERIFY_PROMPT.confirmText).toBe('我知道了');
  });
});
