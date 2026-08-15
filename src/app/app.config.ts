import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { provideClientHydration } from '@angular/platform-browser';
import { provideHlmSidebarConfig } from '@spartan-ng/helm/sidebar';

import { routes } from './app.routes';
import { authInterceptor } from '@core/http/auth.interceptor';
import { errorInterceptor } from '@core/http/error.interceptor';
import { provideApiConfiguration } from './api/api-configuration';
import { environment } from '@env';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideClientHydration(),

    provideHttpClient(withFetch(), withInterceptors([authInterceptor, errorInterceptor])),

    provideApiConfiguration(environment.apiBaseUrl),

    provideHlmSidebarConfig({ sidebarWidth: '236px', sidebarWidthIcon: '68px' }),
  ],
};
