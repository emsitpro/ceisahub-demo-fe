import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideHammer } from '@ng-icons/lucide';
import { HlmEmptyImports } from '@spartan-ng/helm/empty';
import { navFor } from '@layout/nav';
import { findActiveNav } from '@layout/active-route';
import { Session } from '@core/auth/session';

@Component({
  selector: 'app-placeholder',
  imports: [NgIcon, HlmEmptyImports],
  viewProviders: [provideIcons({ lucideHammer })],
  template: `
    <div class="px-7 py-6">
      <h1 class="text-[23px] font-bold tracking-[-0.4px] text-[var(--text)]">{{ title() }}</h1>

      <hlm-empty class="mt-8">
        <hlm-empty-header>
          <hlm-empty-media variant="icon">
            <ng-icon name="lucideHammer" />
          </hlm-empty-media>
          <div hlmEmptyTitle>Layar ini belum dibangun</div>
          <p hlmEmptyDescription>
            Bagian ini menyusul sesuai urutan di rencana Bulan 1. Untuk sekarang, gunakan menu di
            samping untuk berpindah.
          </p>
        </hlm-empty-header>
      </hlm-empty>
    </div>
  `,
})
export class Placeholder {
  private readonly _router = inject(Router);
  private readonly _session = inject(Session);

  private readonly _url = toSignal(
    this._router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map(() => this._router.url),
    ),
    { initialValue: this._router.url },
  );

  protected readonly title = computed(() => {
    const active = findActiveNav(navFor(this._session.user()?.role), this._url());
    return active?.child?.label ?? active?.item.label ?? 'Beranda';
  });
}
