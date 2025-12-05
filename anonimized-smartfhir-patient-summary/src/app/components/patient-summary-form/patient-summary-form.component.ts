import {Component, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import {CommonModule} from '@angular/common';
import {MatButtonModule} from '@angular/material/button';
import {PatientSummaryDataService} from "../../services/data/patient-summary-data.service";
import {PatientSummaryResponse} from "../../models/patient-summary-response";
import {AdvancedDirectivesComponent} from "./ps-form-components/advanced-directives/advanced-directives.component";
import {
  AllergiesIntoleranceComponent
} from "./ps-form-components/allergies-intolerance/allergies-intolerance.component";
import {
  CurrentClinicalStatusComponent
} from "./ps-form-components/current-clinical-status/current-clinical-status.component";
import {FamilyHistoryComponent} from "./ps-form-components/family-history/family-history.component";
import {ImmunizationsComponent} from "./ps-form-components/immunizations/immunizations.component";
import {PatientComponent} from "./ps-form-components/patient/patient.component";
import {
  PrescribedMedicationsComponent
} from "./ps-form-components/prescribed-medications/prescribed-medications.component";
import {ProblemsComponent} from "./ps-form-components/problems/problems.component";
import {ProceduresComponent} from "./ps-form-components/procedure/procedure.component";
import {ProviderSourceComponent} from "./ps-form-components/provider-source/provider-source.component";
import {SocialHistoryComponent} from "./ps-form-components/social-history/social-history.component";
import {MatIconModule} from "@angular/material/icon";
import {MatMenuModule} from "@angular/material/menu";
import {AuthenticationService} from '../../services/authentication/authentication.service';
import {MatProgressSpinnerModule} from "@angular/material/progress-spinner";
import {MatSnackBar, MatSnackBarModule} from "@angular/material/snack-bar";
import {PhsaAuthenticationService} from "../../services/authentication/phsa-authentication.service";
import {catchError, EMPTY, map, Observable} from "rxjs";
import {CurrentClinicalStatusData} from "../../models/current-clinical-status-data";
import {SocialHistoryData} from "../../models/social-history-data";
import {MatTooltipModule} from "@angular/material/tooltip";
import {ProblemData} from "../../models/problem-data";
import {ProcedureData} from "../../models/procedure-data";
import {MatDialog, MatDialogModule} from "@angular/material/dialog";
import {MatFormFieldModule} from "@angular/material/form-field";
import {MatInputModule} from "@angular/material/input";
import {UrlDialogComponent} from "./ps-form-components/url-dialog.component";
import {MatSelectModule} from "@angular/material/select";
import {FormHeaderComponent} from "../form-header/form-header.component";
import {PatientDemographicData} from "../../models/patient-demographic-data";

@Component({
  selector: 'app-patient-summary-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatButtonModule,
    MatInputModule,
    MatDialogModule,
    MatFormFieldModule,
    MatIconModule,
    MatMenuModule,
    MatSelectModule,
    AdvancedDirectivesComponent,
    AllergiesIntoleranceComponent,
    CurrentClinicalStatusComponent,
    FamilyHistoryComponent,
    ImmunizationsComponent,
    PatientComponent,
    PrescribedMedicationsComponent,
    ProblemsComponent,
    ProceduresComponent,
    ProviderSourceComponent,
    SocialHistoryComponent,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatTooltipModule,
    FormHeaderComponent
  ],
  templateUrl: './patient-summary-form.component.html',
  styleUrls: ['./patient-summary-form.component.scss']
})
export class PatientSummaryFormComponent implements OnInit {
  recipientOptions = [
    {code: 'Island Health', display: 'Island Health'}
  ];

  showHeader = true;
  patientDemographicData: PatientDemographicData | null = null;
  patientForm: FormGroup;
  patientId!: string;
  patientPhn!: string;
  launchCode!: string;
  patientFullName!: string;
  providerId?: string;
  isLoading = false;
  bundleUrl: string | undefined;

  constructor(
    private fb: FormBuilder,
    private patientSummaryStore: PatientSummaryDataService,
    private authService: AuthenticationService,
    private phsaAuthService: PhsaAuthenticationService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {
    this.patientForm = this.fb.group({
      fhirRecipient: ['Island Health', Validators.required]
    });
  }

  async ngOnInit(): Promise<void> {
    this.isLoading = true;

    const urlParams = new URLSearchParams(window.location.search);
    let bannerParam = urlParams.get('need_patient_banner');

    if (bannerParam !== null) {
      sessionStorage.setItem('need_patient_banner', bannerParam);
    } else {
      bannerParam = sessionStorage.getItem('need_patient_banner');
    }

    this.showHeader = bannerParam === null || bannerParam === 'true';

    const isLaunchEntryPoint = urlParams.has('iss') && urlParams.has('launch');
    if (isLaunchEntryPoint) {
      this.invalidateTokens();
    }
    await this.checkAndAuthenticate();
  }

  /**
   * Invalidate stored tokens.
   */
  private invalidateTokens(): void {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('phsa-access_token');
    localStorage.removeItem('phsa-refresh_token');
  }

  /**
   * Checks token status and initiates authentication if needed
   */
  private async checkAndAuthenticate(): Promise<void> {
    const oscarTokenValid = !this.authService.isTokenExpired();

    // If the Oscar token is invalid, trigger its login process
    if (!oscarTokenValid) {
      try {
        await this.authService.login();
      } catch (error: any) {
        this.showSnackBar(error?.message || 'Error during Oscar authentication.', 'error');
        this.isLoading = false;
        this.patientForm.disable();
      }
      return;
    }

    // Load patient summary data first so we obtain the patient PHN needed for PHSA token validation.
    this.loadPatientSummaryData().subscribe({
      next: () => {
        if (!this.patientId) {
          this.showSnackBar('Invalid patient ID, this application must be launched from inside an open patient chart', 'error');
          return;
        }

        if (!this.patientPhn) {
          this.showSnackBar('Patient PHN is required but not available.', 'error');
          return;
        }

        const phsaTokenValid = !this.phsaAuthService.isTokenExpired();

        if (!phsaTokenValid) {
          // If PHSA token is invalid, initialize PHSA authentication and then trigger login.
          this.phsaAuthService.initialize(this.patientId, this.patientPhn)
            .then(() => {
              this.phsaAuthService.login(this.launchCode);
            })
            .catch((error) => {
              this.showSnackBar(error?.message || 'Error initializing PHSA authentication.', 'error');
            });
        } else {
          // Both tokens are valid;
          this.showSnackBar('Patient data loaded successfully!', 'success');
          this.isLoading = false;
        }
      },
      error: (error) => {
        this.showSnackBar(error?.message || 'Error loading patient data. Please try again.', 'error');
      }
    });
  }

  private handleOAuthError(error: any, fallbackMessage: string): void {
    let errorMessage = fallbackMessage;

    if (error?.error) {
      const err = error.error;

      // Case 1: Backend returned a structured error object
      if (typeof err === 'object') {
        const message = err.message || fallbackMessage;
        const details = err.details;

        errorMessage = message;

        if (details && details !== 'N/A' && details !== message) {
          errorMessage += ` (${details})`;
        }

        // Case 2: Backend returned a plain string (e.g., 500 text/plain response)
      } else if (typeof err === 'string') {
        errorMessage = err;
      }
    } else if (error?.message) {
      // Fallback if error.message exists
      errorMessage = error.message;
    } else if (typeof error === 'string') {
      // Raw error string (rare)
      errorMessage = error;
    }

    this.showSnackBar(errorMessage, 'error');
    this.isLoading = false;

    // For debugging - remove or comment in production
    console.error('OAuth error:', error);
  }

  loadPatientSummaryData(): Observable<void> {
    const token = localStorage.getItem('access_token');

    if (!token) {
      this.handleOAuthError(new Error('No authentication token found. Please log in.'), 'No authentication token found. Please log in.');
      return EMPTY;
    }

    //Retrieve patient ID and provider ID from the oAuth token context
    this.patientId = this.authService.getPatientIdFromToken(token);
    this.providerId = this.authService.getPractitionerIdFromToken(token);

    return this.patientSummaryStore.fetchPatientSummaryData(token).pipe(
      map((data: PatientSummaryResponse) => {
        if (!data || !data.patientDemographicData) {
          throw new Error("Invalid patient data received.");
        }

        this.patientDemographicData = data.patientDemographicData!;
        this.patientPhn = data.patientDemographicData.healthNumber;
        this.patientFullName = `${data.patientDemographicData.firstName}-${data.patientDemographicData.lastName}`;
        this.launchCode = data.contextLaunchCode;

        return void 0;
      }),
      catchError((error: any) => {
        this.handleOAuthError(error, 'Error fetching patient summary data.');
        return EMPTY;
      })
    );
  }

  loadTestPatientData(): void {
    this.isLoading = true;
    if (this.patientForm.disabled) {
      this.patientForm.enable();
    }

    this.patientSummaryStore.getTestPatientSummary().subscribe({
      next: (data: PatientSummaryResponse) => {
        this.patientDemographicData = data.patientDemographicData!;
        this.patientId = data.patientId;
        this.providerId = data.practitionerId;
        this.patientPhn = data.patientDemographicData.healthNumber;
        this.patientFullName = data.patientFullName;
        this.showSnackBar('Test patient data loaded successfully!', 'success');
        this.isLoading = false;
      },
      error: (error: any) => {
        console.error('Error loading test patient data:', error);
        this.showSnackBar('Failed to load test patient data.', 'error');
        this.isLoading = false;
      }
    });
  }

  openSearchDialog(): void {
    const dialogRef = this.dialog.open(UrlDialogComponent, {
      width: '400px',
      data: {title: 'Enter FHIR Bundle URL'}
    });

    dialogRef.afterClosed().subscribe((bundleUrl: string | undefined) => {
      if (bundleUrl) {
        this.fetchPatientSummary(bundleUrl);
      }
    });
  }

  get computedAge(): number {
    if (!this.patientDemographicData?.dob) return 0;
    const dob = new Date(this.patientDemographicData.dob);
    const diff = Date.now() - dob.getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
  }

  /**
   * Fetch patient summary data from a FHIR Bundle URL.
   * @param bundleUrl - The URL of the FHIR Bundle.
   */
  private fetchPatientSummary(bundleUrl: string): void {
    this.isLoading = true;

    this.patientSummaryStore.fetchPatientSummaryFromBundleUrl(bundleUrl).subscribe({
      next: (data: PatientSummaryResponse) => {
        this.patientFullName = `${data.patientDemographicData?.firstName}-${data.patientDemographicData?.lastName}`;
        this.showSnackBar('Patient summary loaded successfully!', 'success');
        this.isLoading = false;
      },
      error: () => {
        this.showSnackBar('Failed to load patient summary.', 'error');
        this.isLoading = false;
      }
    });
  }

  /**
   * Submits the form as a Communication Request or Bundle
   */
  onSubmit(): void {
    this.patientForm.markAllAsTouched();

    if (this.patientForm.invalid) {
      this.showSnackBar('Please fill out all required fields.', 'error');
      return;
    }

    const formValue = this.retrieveFormValueAsPatientSummaryResponse();
    this.isLoading = true;
    const token = localStorage.getItem('phsa-access_token');

    if (!token || this.phsaAuthService.isTokenExpired()) {
      this.handleOAuthError(new Error('No valid PHSA access token found. Please log in.'), 'No valid PHSA access token found. Please log in.');
      return;
    }

    // Process communication and retrieve the generated FHIR bundle
    this.patientSummaryStore.processSummaryToCommunication(formValue, token).subscribe({
      next: (fhirBundle: any) => {
        this.showSnackBar('FHIR Communication Request created successfully!', 'success');
        this.isLoading = false;

        // Open the dialog to ask if the user wants to send the bundle
        const dialogRef = this.dialog.open(UrlDialogComponent, {
          width: '400px',
          data: {title: 'Send FHIR Bundle'},
        });

        dialogRef.afterClosed().subscribe((url: string | undefined) => {
          if (url) {
            this.submitBundle(fhirBundle, url);
          }
        });
      },
      error: () => {
        this.isLoading = false;
        this.showSnackBar('Failed to generate FHIR Bundle. Please try again.', 'error');
      },
    });
  }

  /**
   * Sends the generated FHIR bundle to the FHIR server
   * @param fhirBundle - The generated FHIR bundle
   * @param url - The FHIR server URL
   */
  submitBundle(fhirBundle: string, url: string): void {
    this.isLoading = true;

    this.patientSummaryStore.sendFhirBundle(fhirBundle, url).subscribe({
      next: (response: { message?: string; error?: string }) => {
        if (response?.message) {
          this.showSnackBar(response.message, 'success');
        } else {
          const errorMessage = response?.error || 'Unknown error occurred.';
          console.error('Error in response:', errorMessage);
          this.showSnackBar(errorMessage, 'error');
        }
        this.isLoading = false;
      },
      error: (error: any) => {
        console.error('Error sending FHIR Bundle:', error);
        const errorMessage = error?.error?.error || 'Failed to send FHIR Bundle. Please try again.';
        this.showSnackBar(errorMessage, 'error');
        this.isLoading = false;
      },
    });
  }

  showSnackBar(message: string, type: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 0,
      panelClass: type === 'success' ? 'snack-bar-success' : 'snack-bar-error'
    });
  }

  generatePdf(orientation: string): void {
    const formValue = this.retrieveFormValueAsPatientSummaryResponse();

    this.patientSummaryStore.generatePdf(formValue, orientation).subscribe((pdfBlob: Blob) => {
      const url = window.URL.createObjectURL(pdfBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${this.patientFullName}-PatientSummary-${orientation}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    });
  }

  retrieveFormValueAsPatientSummaryResponse(): PatientSummaryResponse {
    const demographicData = this.patientForm.get('patientDemographicData')?.getRawValue();
    const patientFullName = `${demographicData?.firstName || ''} ${demographicData?.lastName || ''}`.trim();

    const healthRecordTrustee = this.patientForm.get('healthRecordTrustee')?.getRawValue();

    return {
      patientId: this.patientId,
      patientFullName: patientFullName,
      patientDemographicData: demographicData || {},
      practitionerId: this.providerId || '',
      practitionerData: this.patientForm.get('providerSource')?.getRawValue() || {},

      allergiesIntoleranceData: this.patientForm.get('allergiesIntolerance')?.getRawValue()?.allergies || [],
      procedureData: this.transformProcedureData(this.patientForm.get('procedures')?.getRawValue()?.procedures || []),

      medicationData: {
        medicationStatementList: this.patientForm.get('prescribedMedications')?.getRawValue()?.medications || [],
        blisterPack: this.patientForm.get('prescribedMedications')?.getRawValue()?.blisterPack || false,
        note: this.patientForm.get('prescribedMedications')?.getRawValue()?.note || '',
      },

      problemData: this.transformProblemData(this.patientForm.get('problems')?.getRawValue()?.problems || []),
      immunizationData: {
        immunizationDataList: this.patientForm.get('immunizations')?.getRawValue()?.immunizations || [],
        note: this.patientForm.get('immunizations')?.getRawValue()?.note || '',
      },

      managingOrganizationId: healthRecordTrustee?.organizationId || '',
      organizationData: healthRecordTrustee || {},

      socialHistoryData: this.mapSocialHistoryFormToData(),
      familyHistoryData: this.patientForm.get('familyHistory')?.getRawValue()?.notes || '',
      advancedDirectivesData: this.patientForm.get('advancedDirectives')?.getRawValue()?.note || '',
      currentClinicalStatusData: this.mapClinicalStatusFormToData(),
      fhirRecipient: this.patientForm.get('fhirRecipient')?.value || '',
      contextLaunchCode: this.launchCode
    };
  }

  private transformProcedureData(procedures: any[]): ProcedureData[] {
    return procedures.map(procedure => ({
      procedureId: procedure.procedureId || '',
      procedure: procedure.procedure || '',
      datePerformed: procedure.datePerformed || '',
      note: procedure.note || ''
    }));
  }

  private transformProblemData(problems: any[]): ProblemData[] {
    return problems.map(problem => ({
      conditionId: problem.conditionId || '',
      problem: problem.problem || '',
      onsetDate: problem.onsetDate || '',
      note: problem.note || '',
      active: typeof problem.active === 'object' && problem.active !== null
        ? !!problem.active.value
        : !!problem.active
    }));
  }

  /**
   * Map Social History Form Values into SocialHistoryData array.
   */
  private mapSocialHistoryFormToData(): SocialHistoryData[] {
    const socialHistoryForm = this.patientForm.get('socialHistory')?.getRawValue();
    const result: SocialHistoryData[] = [];

    if (socialHistoryForm) {
      if (socialHistoryForm.smoking) {
        result.push({
          observationId: '',
          socialHistoryType: 'SMOKING_STATUS',
          text: socialHistoryForm.smoking,
          note: 'Tobacco smoking status'
        });
      }
      if (socialHistoryForm.etoh) {
        result.push({
          observationId: '',
          socialHistoryType: 'ALCOHOL_USE',
          text: socialHistoryForm.etoh,
          note: 'Alcohol use'
        });
      }
      if (socialHistoryForm.risksNote) {
        result.push({
          observationId: '',
          socialHistoryType: 'RISK_NOTES',
          text: socialHistoryForm.risksNote,
          note: 'Social History Risks'
        });
      }
    }

    return result;
  }

  /**
   * Map Clinical Status Form Values into CurrentClinicalStatusData array.
   */
  private mapClinicalStatusFormToData(): CurrentClinicalStatusData[] {
    const clinicalStatusForm = this.patientForm.get('currentClinicalStatus')?.getRawValue();
    const result: CurrentClinicalStatusData[] = [];

    if (clinicalStatusForm?.note) {
      result.push({
        observationId: '',
        note: clinicalStatusForm.note
      });
    }

    return result;
  }

}
