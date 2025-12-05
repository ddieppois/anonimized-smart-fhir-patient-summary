# PHSA-LRA-SmartFHIR-Patient-Summary

## Overview

The **PHSA-LRA-SmartFHIR-Patient-Summary** is an Angular 19 application built using Angular Material as the UI framework. This application displays a FHIR Patient Summary form that medical providers use to manage patient data. The form contains 12 sections, allowing medical professionals to update patient information and submit changes to a backend server.

The app supports:

- Patient summary loading and modification across 12 sections: Advanced Directives, Allergies & Intolerances, Current Clinical Status, Family History, Social History, Health Record Trustee, Immunization, Patient Demographics, Prescribed Medication, Problems, Procedure, and Provider.
- PDF generation of the patient summary form
- Loading bundle (FHIR bundle URL) as patient summary form
- Submission of the patient summary as a `bundle.json` file to any ISS server recipient

## Requirements

To run the app locally, the following are required:

1. **Node.js** installed.
2. The accompanying backend API: [phsa-lra-smartfhir-patient-summary-api](http://localhost:8080) running locally or on a specified URL.
3. OAuth2 authentication with access to the [OSCAR server](https://apps-health.kai-oscar.com/kaiemr/api/fhir/r4/clinic/) as well as PHSA oAuth credentials.

## Setup and Installation

Follow these steps to set up and run the application locally:

1. Clone the repository:
   ```bash
   git clone https://github.com/your-repo/phsa-lra-smartfhir-patient-summary.git
   cd phsa-lra-smartfhir-patient-summary
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Define the API URL in the `environment.local.ts` file (if not already configured):
   ```typescript
   apiUrl: 'http://localhost:8080'
   ```

4. Build the application:
   ```bash
   ng build
   ```

5. Start the application:
   ```bash
   ng serve --configuration local
   ```

6. Access the app by navigating to [http://localhost:4200](http://localhost:4200) in your browser.

## Features

- **Patient Summary Form**: View and modify patient summary information.
- **PDF Generation**: Generate a PDF of the patient summary via the menu button.
- **Bundle loading**: Load a bundle (FHIR bundle URL) as the patient summary form via the menu button.
- **FHIR Server Integration**: Submitting the form generates a `bundle.json` file for upload to a FHIR server.

## Login workflow (patient-summary-form.component.ts)

On startup, the form component first checks for a valid OSCAR token via AuthenticationService.isTokenExpired(). 
If it’s missing or expired, it immediately redirects into the OSCAR SMART-on-FHIR flow (authService.login()), returning to the app’s OSCAR callback URL (/emrLogin), where the OscarAuthenticationComponent exchanges the code for tokens.
Once the OSCAR token is valid, we fetch the patient summary (which gives us the patient’s PHN and launch code).
Only then do we verify the PHSA token via PhsaAuthenticationService.isTokenExpired().
If that’s expired or absent, we initialize PHSA (passing patientId and PHN), redirect into its OAuth flow, and return to /phsaLogin where PhsaOAuthComponent exchanges the code.
Only after both tokens are valid do we unlock the form and load all patient data for display.

## Authentication

The app uses OAuth2 for authentication based on the SMART on FHIR protocol. When you officially launch the application (from Oscar), it expects two query parameters in the URL:

- `iss` – the FHIR server’s base URL (the “issuer”)
- `launch` – the EHR launch code
- `need_patient_banner` - a boolean value indicating whether to show the patient banner or not (Optional)

### How it works

1. **Fetch SMART Configuration**  
   The service calls the FHIR server’s `.well-known/smart-configuration` endpoint:
   ```http
   GET {iss}/.well-known/smart-configuration
   ```
   to retrieve:

- `authorization_endpoint`
- `token_endpoint`  
  These endpoints are stored in `localStorage` for subsequent use.

2. **Map `iss` → `client_id`**  
   The `client_id` is selected based on the `iss` value using the `environment.oAuth.issClientMapping` object in `src/environments/environment.ts`:
   ```typescript
   oAuth: {
     issClientMapping: {
       'https://apps-health.iss/api/fhir/r4/clinic/': 'exampleclientId',
       'https://main.dev.api.iss.ca/fhir': 'exampleclientId',
       // Add new mappings here:
       // '<your-fhir-issuer-url>/': '<your-client-id>',
     },
     callbackUrl: 'http://localhost:4200/emrLogin',
     scope: 'offline_access openid profile user/exampleScopes',
     // other settings...
   }
   ```
   Internally, `AuthenticationService.getClientIdForIss(iss)` returns `environment.oAuth.issClientMapping[iss]` (or `''` if missing), and stores it in `localStorage`.

3. **Perform PKCE Flow**

- A **code verifier** and **code challenge** are generated.
- The user is redirected to:
  ```
  {authorization_endpoint}
    ?response_type=code
    &client_id={clientId}
    &redirect_uri={callbackUrl}
    &scope={scope}
    &launch={launchCode}
    &code_challenge={codeChallenge}
    &code_challenge_method=S256
    &state={state}
  ```

4. **Exchange Code for Tokens**  
   Upon redirection back with `?code={authCode}`, the service posts to the `token_endpoint`:
   ```http
   POST {tokenEndpoint}
   Content-Type: application/x-www-form-urlencoded

   grant_type=authorization_code
   &client_id={clientId}
   &redirect_uri={callbackUrl}
   &code={authCode}
   &code_verifier={codeVerifier}
   ```
   and stores `access_token` and `refresh_token` in `localStorage`.

### Adding or Updating Client Mappings and Scopes

When adding support for a new FHIR server (new `iss`), you may need more than just a client‐ID mapping:

1. **Environment Configuration**

- Open `src/environments/environment.ts`.
- In the `oAuth.issClientMapping` object, add your new entry:
  ```typescript
  oAuth: {
    issClientMapping: {
      ...,
      'https://your-new-fhir-server.com/': 'your-new-client-id',
    },
    // existing settings
  }
  ```

2. **Scope Customization**  
   If your new server requires a different set of scopes than the default, you have two options:

- **Per‐ISS scope map**: extend `environment.oAuth` to include an `issScopeMapping`, e.g.:
  ```typescript
  oAuth: {
    issScopeMapping: {
      'https://apps-health.kai-oscar.com/kaiemr/api/fhir/r4/clinic/': environment.oAuth.scope,
      'https://main.dev.api.healthcarebc.ca/fhir': environment.oAuth.scope,
      'https://your-new-fhir-server.com/': 'openid profile patient/*.* launch/launch',
    },
    // ...
  }
  ```
  and update `AuthenticationService` to pick `scope` based on `iss` similar to `getClientIdForIss`.
- **Dedicated environment file**: if the workflow diverges significantly, create a new environment (e.g. `environment.newFhir.ts`) with its own `oAuth` settings and import it as needed.

3. **Custom Service Implementation**  
   For servers requiring non‐standard flows or token post-processing (e.g., PHSA where you must parse the token’s `context` to extract values), consider creating a new subclass or alternative service:
   ```ts
   @Injectable({ providedIn: 'root' })
   export class PhsaAuthenticationService extends AuthenticationService {
     // override or extend initialization, login, or token exchange
     // e.g. parse token context for specific claims
     // or add custom logic for the new FHIR server
   }
   ```
   Then bind your new service in the module or component providers when targeting that ISS.
   The full logic for oAuth workflow is in patient-summary-form.component.ts. specifically in checkAndAuthenticate() method.
   TODO: If the login logic diverge from oscar we might need to refactor the checkAndAuthenticate () method to an independent service.

4. **No Code Changes for Basic Mapping**  
   If your new server uses the same scopes and a standard OAuth2 + SMART‐on‐FHIR flow, adding the mapping in step 1 is sufficient. The `AuthenticationService` will automatically:

- Fetch the `.well-known/smart-configuration`
- Map `iss` → `client_id`
- Use PKCE to log in with the configured scopes

## Adding New FHIR Recipients

To add a new recipient for bundle/form submission:

1. Open the `PatientSummaryFormComponent` file (e.g. `src/app/patient-summary-form/patient-summary-form.component.ts`).
2. Locate the `recipientOptions` array:
   ```typescript
   recipientOptions = [
     { code: 'Island Health', display: 'Island Health' }
   ];
   ```
3. Add your new recipient entry:
   ```typescript
   recipientOptions.push({ code: 'NewOrg', display: 'New Organization' });
   ```
4. The `<mat-select formControlName="fhirRecipient">` in the template will automatically include it.  
   The selected `code` value will be sent as the `fhirRecipient` property in the submitted `PatientSummaryResponse`.

In addition to the frontend change, you must also register your new recipient on the backend so the `BundleGeneratorService` can look it up and embed the correct identifier in the `CommunicationRequest`. To do this:

1. **Add a new enum constant**  
   In `FhirRecipient.java`, add an entry with your display name, FHIR naming-system URI, and code value:
   ```java
   public enum FhirRecipient {
       ISLAND_HEALTH("Island Health", "https://health.gov.bc.ca/fhir/NamingSystem/ca-bc-plr-ipc", "IPC.00183454.BC.PRS"),
       NEW_ORG("New Organization", "https://your-org.fhir/NamingSystem/your-system", "YOUR.CODE.VALUE");
   
       private final String name;
       private final String system;
       private final String value;
   
       FhirRecipient(String name, String system, String value) {
           this.name = name;
           this.system = system;
           this.value = value;
       }
   
       public static FhirRecipient fromName(String name) {
           for (FhirRecipient fhirRecipient : FhirRecipient.values()) {
               if (fhirRecipient.getName().equals(name)) {
                   return fhirRecipient;
               }
           }
           return null;
       }
   }
   ```

2. **Ensure `fromName()` will match**  
   The `fromName(String name)` method will then return your `NEW_ORG` enum whenever the front end submits `"New Organization"`.

3. **Rebuild and redeploy the API**  
   After adding your enum, recompile and redeploy the `phsa-lra-smartfhir-patient-summary-api`. At runtime,  
   `BundleGeneratorService.processCommunication(...)` will:
  - Call `FhirRecipient.fromName(response.getFhirRecipient())`
  - Use the enum’s `system` and `value` to create a contained `Practitioner` for the recipient
  - Attach that `Practitioner` reference to the `Communication` resource

With this in place, selecting your new recipient on the front end automatically yields a fully-formed FHIR `CommunicationRequest` targeting that organization.

## Backend API

The backend API required to support this application can be found at [phsa-lra-smartfhir-patient-summary-api](http://localhost:8080). Ensure it is running for full functionality.
