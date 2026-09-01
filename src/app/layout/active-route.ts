import type { ActivatedRouteSnapshot } from '@angular/router';
import type { NavChild, NavGroup, NavItem } from './nav';

export function isActivePath(url: string, link: string): boolean {
  const path = url.split('#')[0].split('?')[0];
  if (link === '/') return path === '/';
  return path === link || path.startsWith(`${link}/`);
}

export interface ActiveNav {
  item: NavItem;
  child?: NavChild;
}

export function findActiveNav(nav: NavGroup[], url: string): ActiveNav | null {
  let best: ActiveNav | null = null;
  let bestLength = -1;

  for (const group of nav) {
    for (const item of group.items) {
      if (item.link && isActivePath(url, item.link) && item.link.length > bestLength) {
        best = { item };
        bestLength = item.link.length;
      }
      for (const child of item.children ?? []) {
        if (child.link && isActivePath(url, child.link) && child.link.length > bestLength) {
          best = { item, child };
          bestLength = child.link.length;
        }
      }
    }
  }

  return best;
}

export function routeCrumb(root: ActivatedRouteSnapshot | null): string | null {
  let crumb: string | null = null;

  for (let route = root; route; route = route.firstChild) {
    const value = route.data['crumb'];
    if (typeof value === 'string') crumb = value;
  }

  return crumb;
}
