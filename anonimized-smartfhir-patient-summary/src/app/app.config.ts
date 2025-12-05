import {ApplicationConfig, importProvidersFrom} from '@angular/core';
import {provideRouter} from '@angular/router';

import {routes} from './app.routes';
import {provideAnimationsAsync} from '@angular/platform-browser/animations/async';
import {MAT_DATE_LOCALE, provideNativeDateAdapter} from "@angular/material/core";
import {provideHttpClient, withFetch} from "@angular/common/http";
import {OAuthModule} from "angular-oauth2-oidc";
import {MAT_FORM_FIELD_DEFAULT_OPTIONS} from "@angular/material/form-field";

export const appConfig: ApplicationConfig = {
  providers: [provideRouter(routes),
    provideAnimationsAsync(),
    importProvidersFrom(),
    provideNativeDateAdapter(),
    {provide: MAT_DATE_LOCALE, useValue: 'en-CA'},
    {
      provide: MAT_FORM_FIELD_DEFAULT_OPTIONS, useValue: {
        appearance: 'outline',
        floatLabel: 'always'
      }
    },
    provideHttpClient(withFetch()), importProvidersFrom(OAuthModule.forRoot())]
};
