import { checkEntryAccess } from '../core/auth';
import type { EntryAccess, VerificationState } from '../core/auth';
import type { HomeEntry } from '../core/types';

/**
 * 会话态：真实环境由登录接口返回的企业认证状态填充；
 * 本单范围内先用内存 mock，认证流程由会员认证工单接入。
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
 * 未认证时返回 false，由调用方展示认证提示，不跳转。
 */
export async function ensureVerified(): Promise<boolean> {
  return getVerificationState().verified;
}

export function accessOf(entry: HomeEntry): EntryAccess {
  return checkEntryAccess(entry, getVerificationState());
}
