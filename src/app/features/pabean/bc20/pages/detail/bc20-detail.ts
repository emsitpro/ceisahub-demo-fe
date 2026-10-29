import {
  Component,
  ElementRef,
  afterRenderEffect,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  signal,
  viewChildren,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideBox,
  lucideCheckSquare,
  lucideDollarSign,
  lucideFileText,
  lucidePackage,
  lucidePaperclip,
  lucidePercent,
  lucideTruck,
  lucideUsers,
} from '@ng-icons/lucide';
import { BrnTabsImports } from '@spartan-ng/brain/tabs';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmEmptyImports } from '@spartan-ng/helm/empty';
import { HlmSpinner } from '@spartan-ng/helm/spinner';
import { formatDate, splitInstant, toIsoDate } from '@shared/format/format';
import { problemMessage } from '@shared/validation/problem';
import { Bc20Api } from '../../data/bc20.api';
import { Bc20EditSession } from '../../data/bc20-edit-session';
import { BC20_SECTIONS } from '../../models/bc20-sections';
import { bc20StatusLabel, isBc20Editable } from '../../models/bc20-status';
import { Bc20BarangTab } from './tabs/bc20-barang-tab';
import { Bc20DokumenTab } from './tabs/bc20-dokumen-tab';
import { Bc20EntitasTab } from './tabs/bc20-entitas-tab';
import { Bc20HeaderTab } from './tabs/bc20-header-tab';
import { Bc20KemasanTab } from './tabs/bc20-kemasan-tab';
import { Bc20PengangkutTab } from './tabs/bc20-pengangkut-tab';
import { Bc20PernyataanTab } from './tabs/bc20-pernyataan-tab';
import { Bc20PungutanTab } from './tabs/bc20-pungutan-tab';
import { Bc20TransaksiTab } from './tabs/bc20-transaksi-tab';

@Component({
  selector: 'app-bc20-detail',
  imports: [
    NgIcon,
    BrnTabsImports,
    HlmButtonImports,
    HlmEmptyImports,
    HlmSpinner,
    Bc20BarangTab,
    Bc20DokumenTab,
    Bc20EntitasTab,
    Bc20HeaderTab,
    Bc20KemasanTab,
    Bc20PengangkutTab,
    Bc20PernyataanTab,
    Bc20PungutanTab,
    Bc20TransaksiTab,
  ],
  providers: [Bc20EditSession],
  viewProviders: [
    provideIcons({
      lucideFileText,
      lucideUsers,
      lucidePaperclip,
      lucideTruck,
      lucidePackage,
      lucideDollarSign,
      lucideBox,
      lucidePercent,
      lucideCheckSquare,
    }),
  ],
  templateUrl: './bc20-detail.html',
  host: { '(window:resize)': 'measureThumb()' },
  styles: `
    :host {
      display: block;
    }
  `,
})
export class Bc20Detail {
  private readonly _api = inject(Bc20Api);
  private readonly _router = inject(Router);
  protected readonly session = inject(Bc20EditSession);

  readonly nomorAju = input.required<string>();
  readonly tab = input<string>();

  protected readonly sections = BC20_SECTIONS;

  protected readonly section = linkedSignal(() => {
    const tab = this.tab();
    return tab && BC20_SECTIONS.some((s) => s.id === tab) ? tab : BC20_SECTIONS[0].id;
  });

  protected readonly doc = rxResource({
    params: () => this.nomorAju(),
    stream: ({ params }) => this._api.detail(params),
  });

  protected readonly errorMessage = computed(() => {
    const error = this.doc.error();
    return error ? problemMessage(error, 'Gagal memuat dokumen.') : null;
  });

  protected readonly docValue = computed(() =>
    this.doc.hasValue() ? this.doc.value() : undefined,
  );

  protected readonly statusLabel = computed(() => bc20StatusLabel(this.docValue()?.status));

  protected readonly editable = computed(() => isBc20Editable(this.docValue()?.status));

  protected readonly updatedLabel = computed(() => {
    const parts = splitInstant(this.docValue()?.updatedAt);
    return parts ? `Diperbarui ${formatDate(toIsoDate(parts.date))} ${parts.time}` : null;
  });

  protected readonly sectionPosition = computed(
    () => BC20_SECTIONS.findIndex((s) => s.id === this.section()) + 1,
  );

  protected readonly nextSection = computed(
    () => BC20_SECTIONS[Math.min(this.sectionPosition(), BC20_SECTIONS.length - 1)],
  );

  private readonly _sectionItems = viewChildren<unknown, ElementRef<HTMLElement>>('sectionItem', {
    read: ElementRef,
  });

  protected readonly thumb = signal({ left: 0, width: 0 });

  protected readonly thumbTransition = computed(() =>
    this.thumb().width
      ? 'left .45s cubic-bezier(.32,.72,0,1), width .45s cubic-bezier(.32,.72,0,1)'
      : 'none',
  );

  constructor() {
    effect(() => this.session.editable.set(this.editable()));
    afterRenderEffect(() => this.measureThumb());
    void document.fonts.ready.then(() => this.measureThumb());
  }

  protected measureThumb(): void {
    const el = this._sectionItems()[this.sectionPosition() - 1]?.nativeElement;
    if (!el?.offsetWidth) return;
    const current = this.thumb();
    if (current.left !== el.offsetLeft || current.width !== el.offsetWidth) {
      this.thumb.set({ left: el.offsetLeft, width: el.offsetWidth });
    }
  }

  protected back(): void {
    void this._router.navigate(['/pabean/bc20']);
  }

  protected reload(): void {
    this.doc.reload();
  }

  protected save(): void {
    this.session.save();
  }

  protected goNext(): void {
    this.section.set(this.nextSection().id);
  }
}
