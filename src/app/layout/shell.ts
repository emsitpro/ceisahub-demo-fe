import { Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  NavigationStart,
  Router,
  RouterLink,
  RouterOutlet,
} from '@angular/router';
import { filter, map } from 'rxjs';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideBell,
  lucideBookOpen,
  lucideChevronDown,
  lucideChevronRight,
  lucideCircleArrowDown,
  lucideEye,
  lucideFile,
  lucideFileText,
  lucideHouse,
  lucideKey,
  lucideList,
  lucideLogOut,
  lucideMenu,
  lucideMoon,
  lucideSearch,
  lucideSettings,
  lucideSun,
  lucideUser,
  lucideUsers,
  lucideFormInput
} from '@ng-icons/lucide';
import { HlmSidebarImports, HlmSidebarService } from '@spartan-ng/helm/sidebar';
import { Auth } from '@core/auth/auth.service';
import { Session } from '@core/auth/session';
import { isSuperAdmin, navFor } from './nav';
import { NgxSonnerToaster } from 'ngx-sonner';
import { Theme } from './theme';
import { findActiveNav, isActivePath, routeCrumb } from './active-route';
import { HlmButtonImports } from '@spartan-ng/helm/button';

@Component({
  selector: 'app-shell',
  imports: [NgxSonnerToaster, RouterOutlet, RouterLink, NgIcon, HlmSidebarImports, HlmButtonImports],
  viewProviders: [
    provideIcons({
      lucideHouse,
      lucideCircleArrowDown,
      lucideFileText,
      lucideList,
      lucideBookOpen,
      lucideUsers,
      lucideSettings,
      lucideSearch,
      lucideMenu,
      lucideMoon,
      lucideSun,
      lucideUser,
      lucideKey,
      lucideEye,
      lucideFile,
      lucideLogOut,
      lucideBell,
      lucideChevronDown,
      lucideChevronRight,
      lucideFormInput
    }),
  ],
  templateUrl: './shell.html',
  host: {
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'userOpen.set(false)',
  },
})
export class Shell {
  private readonly _router = inject(Router);
  private readonly _auth = inject(Auth);
  private readonly _session = inject(Session);
  protected readonly sidebar = inject(HlmSidebarService);
  protected readonly theme = inject(Theme);

  protected readonly url = toSignal(
    this._router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map(() => this._router.url),
    ),
    { initialValue: this._router.url },
  );

  protected readonly navigating = toSignal(
    this._router.events.pipe(
      filter(
        (e) =>
          e instanceof NavigationStart ||
          e instanceof NavigationEnd ||
          e instanceof NavigationCancel ||
          e instanceof NavigationError,
      ),
      map((e) => e instanceof NavigationStart),
    ),
    { initialValue: false },
  );

  private readonly _routeCrumb = toSignal(
    this._router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map(() => routeCrumb(this._router.routerState.snapshot.root)),
    ),
    { initialValue: routeCrumb(this._router.routerState.snapshot.root) },
  );

  protected readonly user = this._session.user;

  protected readonly nav = computed(() => navFor(this.user()?.role));

  protected readonly isAdmin = computed(() => isSuperAdmin(this.user()?.role));

  protected readonly active = computed(() => findActiveNav(this.nav(), this.url()));

  protected readonly openItem = linkedSignal<string | null>(
    () => this.active()?.item.label ?? null,
  );

  protected readonly userOpen = signal(false);
  protected readonly query = signal('');

  protected readonly displayName = computed(() => {
    const user = this.user();
    if (!user) return '';
    return (`${user.firstName} ${user.lastName}`.trim() || user.username).toUpperCase();
  });

  protected readonly initials = computed(() => {
    const user = this.user();
    if (!user) return '';
    const parts = [user.firstName, user.lastName].filter(Boolean);
    const source = parts.length > 0 ? parts : [user.username];
    return source
      .map((part) => part.charAt(0))
      .join('')
      .slice(0, 2)
      .toUpperCase();
  });

  protected readonly groups = computed(() => {
    const nav = this.nav();
    const q = this.query().trim().toLowerCase();
    if (!q) return nav;
    return nav.map((g) => ({
      ...g,
      items: g.items.filter(
        (i) =>
          i.label.toLowerCase().includes(q) ||
          i.children?.some((c) => c.label.toLowerCase().includes(q)),
      ),
    })).filter((g) => g.items.length > 0);
  });

  protected readonly crumbs = computed(() => {
    const active = this.active();
    if (!active) return ['Home'];

    const base = active.child ? [active.item.label, active.child.label] : [active.item.label];
    const crumb = this._routeCrumb();
    return crumb ? [...base, crumb] : base;
  });

  protected readonly collapsed = computed(() => this.sidebar.state() === 'collapsed');

  protected onDocumentClick(event: MouseEvent): void {
    if (!this.userOpen()) return;
    const target = event.target as Element | null;
    if (!target?.closest('[data-user-menu]')) this.userOpen.set(false);
  }

  protected signOut(): void {
    this.userOpen.set(false);
    this._auth.signOut();
    void this._router.navigate(['/login']);
  }

  protected toggleItem(label: string): void {
    this.openItem.update((current) => (current === label ? null : label));
  }

  protected isChildActive(link?: string): boolean {
    return !!link && isActivePath(this.url(), link);
  }

  protected isItemActive(label: string): boolean {
    return this.active()?.item.label === label;
  }
}
