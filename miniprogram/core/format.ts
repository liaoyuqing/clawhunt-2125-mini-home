function pad(n: number): string {
  return n < 10 ? '0' + n : String(n);
}

/** 活动开始时间：12月18日 14:00 */
export function formatEventStartAt(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '时间待定';
  return date.getMonth() + 1 + '月' + date.getDate() + '日 ' + pad(date.getHours()) + ':' + pad(date.getMinutes());
}

export function remainingSeatsText(remaining: number, total: number): string {
  if (total > 0) return '余 ' + remaining + ' / ' + total + ' 席';
  return '余 ' + remaining + ' 席';
}

/** 报名进度：已报名占比的百分比（0-100）。 */
export function seatFillPercent(remaining: number, total: number): number {
  if (total <= 0) return 0;
  const taken = Math.max(0, total - remaining);
  return Math.min(100, Math.round((taken / total) * 100));
}

export function formatCount(value: number): string {
  if (value < 10000) return String(value);
  return (value / 10000).toFixed(1).replace(/\.0$/, '') + '万';
}

/** 资源发布时间：11-28 */
export function formatPublishedAt(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return pad(date.getMonth() + 1) + '-' + pad(date.getDate());
}
