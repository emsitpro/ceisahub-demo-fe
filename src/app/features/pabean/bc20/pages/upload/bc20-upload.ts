import { HttpResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmEmptyImports } from '@spartan-ng/helm/empty';
import { HlmSpinner } from '@spartan-ng/helm/spinner';
import { formatQuantity } from '@shared/format/format';
import { notifyError } from '@shared/ui/notify';
import { problemMessage } from '@shared/validation/problem';
import { Bc20Api } from '../../data/bc20.api';
import type {
  Bc20ImportReport,
  Bc20ImportResult,
  Violation,
  ViolationSeverity,
} from '../../models/bc20-import.model';
import {
  distinctRows,
  fileRejection,
  formatCheckedAt,
  formatFileSize,
  groupViolations,
  importRejection,
  importTally,
  sheetState,
} from '../../models/import-findings';

type SeverityFilter = 'all' | ViolationSeverity;

@Component({
  selector: 'app-bc20-upload',
  imports: [HlmButtonImports, HlmEmptyImports, HlmSpinner],
  templateUrl: './bc20-upload.html',
  styles: `
    .step-progress {
      position: relative;
      overflow: hidden;
      background: var(--surface-3);
    }
    .step-progress::after {
      content: '';
      position: absolute;
      inset-block: 0;
      inline-size: 34%;
      border-radius: inherit;
      background: linear-gradient(90deg, transparent, var(--brand), transparent);
      animation: step-progress 1.15s ease-in-out infinite;
    }
    @keyframes step-progress {
      from {
        transform: translateX(-100%);
      }
      to {
        transform: translateX(394%);
      }
    }
    .step-burst::before {
      content: '';
      position: absolute;
      inset: 0;
      border: 2px solid var(--brand);
      border-radius: 9999px;
      animation: step-ring 0.5s ease-out forwards;
    }
    @keyframes step-ring {
      from {
        transform: scale(0.65);
        opacity: 0.6;
      }
      to {
        transform: scale(2);
        opacity: 0;
      }
    }
    .step-spark {
      position: absolute;
      inset-block-start: 50%;
      inset-inline-start: 50%;
      inline-size: 3px;
      block-size: 3px;
      margin: -1.5px;
      border-radius: 9999px;
      background: var(--brand);
      animation: step-spark 0.6s ease-out forwards;
    }
    @keyframes step-spark {
      from {
        transform: rotate(var(--angle)) translateY(-3px) scale(1);
        opacity: 1;
      }
      to {
        transform: rotate(var(--angle)) translateY(-17px) scale(0);
        opacity: 0;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .step-burst {
        display: none;
      }
      .step-progress::after {
        inline-size: 100%;
        background: var(--brand);
        opacity: 0.45;
        animation: none;
      }
    }
  `,
})
export class Bc20Upload {
  private readonly _api = inject(Bc20Api);
  private readonly _router = inject(Router);

  protected readonly formatQuantity = formatQuantity;
  protected readonly sheetState = sheetState;

  protected readonly sparks = [0, 60, 120, 180, 240, 300];

  protected readonly severityOptions = [
    { value: 'all', label: 'Semua' },
    { value: 'Error', label: 'Tidak Valid' },
    { value: 'Warning', label: 'Peringatan' },
  ] as const satisfies readonly { value: SeverityFilter; label: string }[];

  protected readonly step = signal<1 | 2 | 3>(1);
  protected readonly file = signal<File | null>(null);
  protected readonly checkedAt = signal<Date | null>(null);
  protected readonly report = signal<Bc20ImportReport | null>(null);
  protected readonly result = signal<Bc20ImportResult | null>(null);
  protected readonly pending = signal<'template' | 'check' | 'import' | null>(null);
  protected readonly busy = computed(() => this.pending() !== null);
  protected readonly checking = computed(() => this.pending() === 'check');
  protected readonly progressStep = computed(() => {
    const pending = this.pending();
    return pending === 'check' ? 1 : pending === 'import' ? 2 : 0;
  });
  protected readonly dragging = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly severity = signal<SeverityFilter>('all');
  protected readonly rejected = signal<Violation[] | null>(null);

  protected readonly steps = computed(() =>
    (
      [
        { n: 1, label: 'Pilih berkas' },
        { n: 2, label: 'Periksa & perbaiki' },
        { n: 3, label: 'Impor' },
      ] as const
    ).map((item) => {
      const current = this.step();
      return {
        n: item.n < current ? '✓' : String(item.n),
        target: item.n,
        label: item.label,
        done: item.n < current,
        active: item.n === current,
      };
    }),
  );

  protected readonly fileLabel = computed(() => {
    const file = this.file();
    const at = this.checkedAt();
    if (!file) return '';
    return at
      ? `${formatFileSize(file.size)} · diperiksa ${formatCheckedAt(at)}`
      : formatFileSize(file.size);
  });

  protected readonly tally = computed(() => {
    const report = this.report();
    return report ? importTally(report) : null;
  });

  protected readonly sheets = computed(() => this.report()?.summary.sheets ?? []);

  protected readonly allGroups = computed(() =>
    groupViolations(this.rejected() ?? this.report()?.violations ?? []),
  );

  protected readonly groups = computed(() => {
    const severity = this.severity();
    const groups = this.allGroups();
    return severity === 'all' ? groups : groups.filter((group) => group.severity === severity);
  });

  protected readonly rejectedRows = computed(() => distinctRows(this.result()?.warnings ?? []));

  protected choose(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (file) this.check(file);
  }

  protected drop(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
    const file = event.dataTransfer?.files?.[0];
    if (file) this.check(file);
  }

  protected dragOver(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(true);
  }

  protected reset(): void {
    this.step.set(1);
    this.file.set(null);
    this.checkedAt.set(null);
    this.report.set(null);
    this.rejected.set(null);
    this.severity.set('all');
    this.errorMessage.set(null);
  }

  protected downloadTemplate(): void {
    this.errorMessage.set(null);
    this.pending.set('template');
    this._api.downloadTemplate(false).subscribe({
      next: (response) => {
        save(response, 'Template-BC20-CeisaHub.xlsx');
        this.pending.set(null);
      },
      error: (error: unknown) => {
        notifyError(error, 'Gagal mengunduh template.');
        this.pending.set(null);
      },
    });
  }

  protected importNow(): void {
    const file = this.file();
    if (!file) return;

    this.errorMessage.set(null);
    this.pending.set('import');
    this._api.importExcel(file).subscribe({
      next: (result) => {
        this.result.set(result);
        this.step.set(3);
        this.pending.set(null);
      },
      error: (error: unknown) => {
        const rejection = importRejection(error);
        if (rejection) {
          this.rejected.set(rejection.violations);
          this.severity.set('all');
        }
        this.errorMessage.set(
          rejection?.message ?? problemMessage(error, 'Gagal mengimpor berkas.'),
        );
        this.pending.set(null);
      },
    });
  }

  protected goToList(): void {
    void this._router.navigate(['/pabean/bc20']);
  }

  private check(file: File): void {
    const rejection = fileRejection(file);
    if (rejection) {
      this.errorMessage.set(rejection);
      return;
    }

    this.errorMessage.set(null);
    this.file.set(file);
    this.pending.set('check');
    this._api.validateExcel(file).subscribe({
      next: (report) => {
        this.report.set(report);
        this.rejected.set(null);
        this.checkedAt.set(new Date());
        this.severity.set('all');
        this.step.set(2);
        this.pending.set(null);
      },
      error: (error: unknown) => {
        this.file.set(null);
        this.errorMessage.set(problemMessage(error, 'Gagal memeriksa berkas.'));
        this.pending.set(null);
      },
    });
  }
}

function save(response: HttpResponse<Blob>, fallback: string): void {
  const body = response.body;
  if (!body) return;

  const url = URL.createObjectURL(body);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileNameOf(response, fallback);
  link.click();
  URL.revokeObjectURL(url);
}

function fileNameOf(response: HttpResponse<Blob>, fallback: string): string {
  const header = response.headers.get('Content-Disposition') ?? '';
  const match = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(header);
  return match ? decodeURIComponent(match[1]) : fallback;
}
