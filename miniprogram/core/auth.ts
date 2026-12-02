import type { HomeEntry } from './types';

export interface VerificationState {
  verified: boolean;
}

export interface EntryAccess {
  allowed: boolean;
  needsVerification: boolean;
}

export const VERIFY_PROMPT = {
  title: '需要会员认证',
  content: '该入口仅对完成企业认证的会员开放，请先提交认证资料。',
  confirmText: '我知道了',
} as const;

/** 入口点击前的可见性判定：visible_to=verified 且当前未认证 => 需要弹认证提示。 */
export function checkEntryAccess(entry: HomeEntry, state: VerificationState): EntryAccess {
  if (entry.visible_to !== 'verified') {
    return { allowed: true, needsVerification: false };
  }
  if (state.verified) {
    return { allowed: true, needsVerification: false };
  }
  return { allowed: false, needsVerification: true };
}
