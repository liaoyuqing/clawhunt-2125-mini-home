export type NavigateMethod = 'switchTab' | 'navigateTo';

export const TAB_PAGES: readonly string[] = ['/pages/home/index', '/pages/opportunity/index'];

function stripQuery(path: string): string {
  const q = path.indexOf('?');
  return q >= 0 ? path.slice(0, q) : path;
}

/** tabBar 页面必须用 switchTab，其余页面用 navigateTo。 */
export function resolveNavigate(target: string): { method: NavigateMethod; url: string } {
  const clean = stripQuery(target);
  if (TAB_PAGES.indexOf(clean) >= 0) {
    return { method: 'switchTab', url: clean };
  }
  return { method: 'navigateTo', url: target };
}
