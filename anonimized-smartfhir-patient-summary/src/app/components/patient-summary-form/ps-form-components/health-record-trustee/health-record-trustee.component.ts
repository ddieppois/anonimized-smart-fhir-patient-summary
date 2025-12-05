import {Component, Input, OnDestroy, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {MatExpansionModule} from '@angular/material/expansion';
import {MatSelectModule} from '@angular/material/select';
import {MatInputModule} from '@angular/material/input';
import {MatFormFieldModule} from '@angular/material/form-field';
import {ReactiveFormsModule} from '@angular/forms';
import {Subscription} from 'rxjs';
import {PatientSummaryDataService} from '../../../../services/data/patient-summary-data.service';
import {OrganizationData} from '../../../../models/organization-data';
import {ValidationService} from '../../../../services/validation.service';
import {MatTooltipModule} from "@angular/material/tooltip";
import {CommonModule} from "@angular/common";

@Component({
  selector: 'app-health-record-trustee',
  standalone: true,
  imports: [
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatExpansionModule,
    ReactiveFormsModule,
    CommonModule,
    MatTooltipModule
  ],
  templateUrl: './health-record-trustee.component.html',
  styleUrls: ['./health-record-trustee.component.scss']
})
export class HealthRecordTrusteeComponent implements OnInit, OnDestroy {
  @Input() parentForm!: FormGroup;
  trusteeFormGroup!: FormGroup;

  private subscription!: Subscription;

  constructor(
    private fb: FormBuilder,
    private patientDataService: PatientSummaryDataService,
    private validationService: ValidationService
  ) {
  }

  ngOnInit(): void {
    // Initialize the form group
    this.trusteeFormGroup = this.fb.group({
      organizationId: [''],
      name: [
        '',
        [Validators.required, Validators.pattern(this.validationService.namePattern)],
      ],
      organizationType: [''],
      phone: ['', [Validators.required, this.validationService.canadianPhoneValidator]],
      email: ['', [Validators.required, Validators.email]],
      addressLine: ['', Validators.required],
      city: ['', Validators.required],
      state: ['', Validators.required],
      postalCode: ['', [Validators.required, this.validationService.canadianPostalCodeValidator]],
      country: [''],
      note: ['']
    });

    // Attach the form group to the parent form
    this.parentForm.setControl('healthRecordTrustee', this.trusteeFormGroup);

    // Subscribe to patient summary data to set organization values
    this.subscription = this.patientDataService.getPatientSummaryData().subscribe({
      next: (data) => {
        if (data?.organizationData) {
          this.setOrganizationData(data.organizationData);
        } else {
          console.warn('No organization data found in the response.');
        }
      },
      error: (error) => {
        console.error('Error loading organization data:', error);
      }
    });

    // Add dynamic phone formatting
    this.addPhoneFormatting('phone');
  }

  /**
   * Populates the form with organization data from the response.
   * Adds null checks for all fields.
   * @param organizationData - OrganizationData to populate the form
   */
  private setOrganizationData(organizationData: OrganizationData): void {
    this.trusteeFormGroup.patchValue({
      organizationId: organizationData?.organizationId ?? '',
      name: organizationData?.name ?? '',
      organizationType: organizationData?.typeOfOrganization ?? '',
      phone: organizationData?.phone ?? '',
      email: organizationData?.email ?? '',
      addressLine: organizationData?.addressLine ?? '',
      city: organizationData?.city ?? '',
      state: organizationData?.state ?? '',
      postalCode: organizationData?.postalCode ?? '',
      country: organizationData?.country ?? '',
      note: organizationData?.notes ?? ''
    });
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  isInvalid(fieldName: string): boolean {
    const control = this.trusteeFormGroup.get(fieldName);
    return this.validationService.isInvalid(control);
  }

  getErrorMessage(fieldName: string): string {
    const control = this.trusteeFormGroup.get(fieldName);
    return this.validationService.getErrorMessage(control, fieldName);
  }

  addPhoneFormatting(fieldName: string): void {
    this.trusteeFormGroup.get(fieldName)?.valueChanges.subscribe((value: string) => {
      if (value) {
        const formattedValue = this.validationService.formatPhoneNumber(value);
        this.trusteeFormGroup.get(fieldName)?.setValue(formattedValue, {emitEvent: false});
      }
    });
  }
}
