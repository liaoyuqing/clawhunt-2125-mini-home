import { checkEntryAccess } from '../core/auth';
import type { EntryAccess, VerificationState } from '../core/auth';
import type { HomeEntry } from '../core/types';

/** 会话态在 wx 本地存储中的键；真实环境由登录接口写入。 */
export const SESSION_STORAGE_KEY = 'session';

/**
 * 会话态：优先读 wx 本地存储（登录接口写入），不可用时回落内存 mock。
 * 本单范围内认证流程由会员认证工单接入，内存态仅作兜底。
 */
const sessionState: VerificationState = { verified: false };

export function getVerificationState(): VerificationState {
  return { ...sessionState };
}

export function setVerified(verified: boolean): void {
  sessionState.verified = verified;
}

/**
 * 仅认证会员入口点击前调用：返回是否已认证。
 * 先读 wx 存储里的 session（未认证时该键为 null），读取失败或为空时回落内存态。
 * 未认证返回 false，由调用方展示认证提示，不跳转。
 */
export async function ensureVerified(): Promise<boolean> {
  try {
    if (typeof wx !== 'undefined' && typeof wx.getStorageSync === 'function') {
      const raw = wx.getStorageSync(SESSION_STORAGE_KEY);
      if (typeof raw === 'string' && raw) {
        const parsed = JSON.parse(raw) as Partial<VerificationState>;
        if (parsed && typeof parsed.verified === 'boolean') return parsed.verified;
      }
    }
  } catch (error) {
    // 存储不可用或格式非法时回落内存态
  }
  return getVerificationState().verified;
}

export function accessOf(entry: HomeEntry): EntryAccess {
  return checkEntryAccess(entry, getVerificationState());
}
