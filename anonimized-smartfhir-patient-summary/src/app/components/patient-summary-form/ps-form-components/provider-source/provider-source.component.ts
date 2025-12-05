import {Component, Input, OnDestroy, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {CommonModule} from '@angular/common';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {MatExpansionModule} from '@angular/material/expansion';
import {MatRadioModule} from '@angular/material/radio';
import {MatButtonModule} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import {startWith, Subscription} from 'rxjs';
import {map} from 'rxjs/operators';
import {PatientSummaryDataService} from '../../../../services/data/patient-summary-data.service';
import {HapiValueSetExpanderService} from '../../../../services/data/hl7/hapi-value-set-expander.service';
import {MatAutocompleteModule} from '@angular/material/autocomplete';
import {ValueSetData} from '../../../../models/value-set-data';
import {ValidationService} from '../../../../services/validation.service';
import {MatTooltipModule} from "@angular/material/tooltip";

@Component({
  selector: 'app-provider-source',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatExpansionModule,
    MatButtonModule,
    MatIconModule,
    MatRadioModule,
    MatAutocompleteModule,
    MatTooltipModule
  ],
  templateUrl: './provider-source.component.html',
  styleUrls: ['./provider-source.component.scss']
})
export class ProviderSourceComponent implements OnInit, OnDestroy {
  @Input() parentForm!: FormGroup;
  providerForm!: FormGroup;
  private subscription!: Subscription;
  showMRPName = false;
  practitionerQualifications: ValueSetData[] = [];
  filteredQualifications: ValueSetData[] = [];

  constructor(
    private fb: FormBuilder,
    private patientDataService: PatientSummaryDataService,
    private hapiValueSetExpanderService: HapiValueSetExpanderService,
    private validationService: ValidationService
  ) {
  }

  ngOnInit(): void {
    this.providerForm = this.fb.group({
      practitionerId: [''],
      lastName: ['', [Validators.required, Validators.pattern(this.validationService.namePattern)]],
      firstName: ['', [Validators.required, Validators.pattern(this.validationService.namePattern)]],
      msp: [''],
      qualification: [null],
      phone: ['', [Validators.required, this.validationService.canadianPhoneValidator]],
      alternatePhone: ['', this.validationService.canadianPhoneValidator],
      primaryCareProvider: [false],
      mrpName: [''],
      fax: [''],
      addressLine: ['', Validators.required],
      city: ['', Validators.required],
      state: ['', Validators.required],
      postalCode: ['', [Validators.required, this.validationService.canadianPostalCodeValidator]],
      country: [''],
      notes: ['']
    });

    this.parentForm.setControl('providerSource', this.providerForm);

    // Load qualification values
    this.hapiValueSetExpanderService.fetchPractitionerQualificationValueSet().subscribe(
      (data: ValueSetData[]) => {
        this.practitionerQualifications = data;
        this.filteredQualifications = data;
      },
      (error) => console.error('Error fetching practitioner qualification ValueSet', error)
    );

    // Subscribe to patient summary data
    this.subscription = this.patientDataService.getPatientSummaryData().subscribe({
      next: (data) => {
        if (data && data.practitionerData) {
          this.providerForm.patchValue(data.practitionerData);
          this.showMRPName = !data.practitionerData.primaryCareProvider;
        }
      },
      error: (error) => console.error('Error loading provider data:', error)
    });

    // Filter qualifications as user types
    this.providerForm.get('qualification')!.valueChanges
      .pipe(
        startWith(''),
        map(value => typeof value === 'string' ? value : value?.display || ''),
        map(displayText => this.filterQualifications(displayText))
      )
      .subscribe(filtered => this.filteredQualifications = filtered);

    // Add dynamic phone formatting
    this.addPhoneFormatting('phone');
    this.addPhoneFormatting('alternatePhone');
    this.addPhoneFormatting('fax');
  }

  filterQualifications(value: string): ValueSetData[] {
    const filterValue = value.toLowerCase();
    return this.practitionerQualifications.filter(option =>
      option.display.toLowerCase().includes(filterValue)
    );
  }

  displayFn(qualification: ValueSetData): string {
    return qualification ? qualification.display : '';
  }

  toggleMRPName(event: Event): void {
    this.showMRPName = (event.target as HTMLInputElement).value === 'no';
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  isInvalid(fieldName: string): boolean {
    const control = this.providerForm.get(fieldName);
    return this.validationService.isInvalid(control);
  }

  getErrorMessage(fieldName: string): string {
    const control = this.providerForm.get(fieldName);
    return this.validationService.getErrorMessage(control, fieldName);
  }

  addPhoneFormatting(fieldName: string): void {
    this.providerForm.get(fieldName)?.valueChanges.subscribe((value: string) => {
      if (value) {
        const formattedValue = this.validationService.formatPhoneNumber(value);
        this.providerForm.get(fieldName)?.setValue(formattedValue, {emitEvent: false});
      }
    });
  }

}
