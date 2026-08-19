import { Component, input } from '@angular/core';

@Component({
  selector: 'app-auth-layout',
  templateUrl: './auth-layout.html',
})
export class AuthLayout {
  readonly heroTitle = input.required<string>();
  readonly heroText = input.required<string>();
  readonly title = input.required<string>();
  readonly subtitle = input.required<string>();
}
