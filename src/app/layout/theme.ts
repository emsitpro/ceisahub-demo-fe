import { DOCUMENT, Injectable, effect, inject, signal } from '@angular/core';

const KEY = 'ceisahub-theme';

@Injectable({ providedIn: 'root' })
export class Theme {
  private readonly _document = inject(DOCUMENT);
  private readonly _window = this._document.defaultView;

  readonly dark = signal(this._window?.localStorage?.getItem(KEY) === 'dark');

  constructor() {
    effect(() => {
      const dark = this.dark();

      this._document.documentElement.classList.toggle('dark', dark);
      this._window?.localStorage?.setItem(KEY, dark ? 'dark' : 'light');
    });
  }

  toggle(): void {
    this.dark.update((d) => !d);
  }
}
