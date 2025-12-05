import {Routes} from '@angular/router';
import {AppComponent} from "./app.component";
import {PatientSummaryFormComponent} from "./components/patient-summary-form/patient-summary-form.component";
import {
  OscarAuthenticationComponent
} from "./components/patient-summary-form/oscar-authentication/oscar-authentication.component";
import {PhsaOAuthComponent} from "./components/patient-summary-form/phsa-oauth/phsa-oauth.component";
import {ErrorComponent} from "./components/patient-summary-form/error/error.component";

export const routes: Routes = [
  {path: '', component: PatientSummaryFormComponent},
  {path: 'emrLogin', component: OscarAuthenticationComponent},
  {path: 'phsaLogin', component: PhsaOAuthComponent},
  {path: 'auth-error', component: ErrorComponent},
  {path: '**', redirectTo: 'auth-error'}
];
