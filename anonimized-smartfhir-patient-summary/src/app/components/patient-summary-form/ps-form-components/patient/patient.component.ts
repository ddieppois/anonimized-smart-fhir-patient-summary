import {Component, Input, OnDestroy, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {startWith, Subscription} from 'rxjs';
import {ValidationService} from '../../../../services/validation.service';
import {PatientSummaryDataService} from '../../../../services/data/patient-summary-data.service';
import {HapiValueSetExpanderService} from '../../../../services/data/hl7/hapi-value-set-expander.service';
import {ValueSetData} from '../../../../models/value-set-data';
import {PatientSummaryResponse} from '../../../../models/patient-summary-response';
import {CommonModule} from '@angular/common';
import {ReactiveFormsModule} from '@angular/forms';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {MatSelectModule} from '@angular/material/select';
import {MatExpansionModule} from '@angular/material/expansion';
import {MatButtonModule} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import {MatDatepickerModule} from '@angular/material/datepicker';
import {MatNativeDateModule} from '@angular/material/core';
import {MatCheckboxModule} from '@angular/material/checkbox';
import {MatRadioModule} from '@angular/material/radio';
import {MatAutocomplete, MatAutocompleteTrigger} from '@angular/material/autocomplete';
import {MatTooltipModule} from "@angular/material/tooltip";

@Component({
  selector: 'app-patient',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatExpansionModule,
    MatButtonModule,
    MatIconModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatCheckboxModule,
    MatRadioModule,
    MatAutocomplete,
    MatAutocompleteTrigger,
    MatTooltipModule
  ],
  templateUrl: './patient.component.html',
  styleUrls: ['./patient.component.scss']
})
export class PatientComponent implements OnInit, OnDestroy {
  @Input() parentForm!: FormGroup;
  patientFormGroup!: FormGroup;
  private subscription!: Subscription;
  genderOptions: ValueSetData[] = [];
  languagesValueSet: ValueSetData[] = [];
  filteredLanguages: ValueSetData[] = [];
  relationshipOptions: ValueSetData[] = [];
  filteredRelationships: ValueSetData[] = [];

  constructor(
    private fb: FormBuilder,
    private patientDataService: PatientSummaryDataService,
    private hapiValueSetExpanderService: HapiValueSetExpanderService,
    private validationService: ValidationService
  ) {
  }

  ngOnInit(): void {
    this.patientFormGroup = this.fb.group({
      patientId: [''],
      lastName: [
        {value: '', disabled: true},
        [Validators.required, Validators.pattern(this.validationService.namePattern)],
      ],
      firstName: [
        {value: '', disabled: true},
        [Validators.required, Validators.pattern(this.validationService.namePattern)],
      ],
      nameUsed: [''],
      dob: [{value: '', disabled: true}, Validators.required],
      gender: [{value: '', disabled: true}, Validators.required],
      genderIdentity: [''],
      healthNumber: [{value: '', disabled: true}, Validators.required],
      cellPhone: ['', this.validationService.canadianPhoneValidator],
      homePhone: ['', this.validationService.canadianPhoneValidator],
      email: ['', Validators.email],
      preferredLanguage: [''],
      interpreterNeeded: [null],
      addressLine: [''],
      city: [''],
      state: [''],
      postalCode: ['', this.validationService.canadianPostalCodeValidator],
      country: [''],
      familyContact: [''],
      relationship: [''],
      familyPhone: ['', this.validationService.canadianPhoneValidator],
      notes: [''],
    });

    this.parentForm.setControl('patientDemographicData', this.patientFormGroup);

    this.hapiValueSetExpanderService.fetchAdministrativeGenderValueSet().subscribe(
      (data: ValueSetData[]) => (this.genderOptions = data),
      (error) => console.error('Error fetching gender ValueSet', error)
    );

    this.hapiValueSetExpanderService.fetchLanguagesValueSet().subscribe(
      (data: ValueSetData[]) => {
        this.languagesValueSet = data;
        this.filteredLanguages = data;
      },
      (error) => console.error('Error fetching languages ValueSet', error)
    );

    this.hapiValueSetExpanderService.fetchRelationshipValueSet().subscribe(
      (data: ValueSetData[]) => {
        this.relationshipOptions = data;
        this.filteredRelationships = data;
      },
      (error) => console.error('Error fetching relationship ValueSet', error)
    );

    this.subscription = this.patientDataService.getPatientSummaryData().subscribe({
      next: (data: PatientSummaryResponse | null) => {
        if (data && data.patientDemographicData) {
          this.patientFormGroup.patchValue(data.patientDemographicData);
        }
      },
      error: (error: any) => console.error('Error loading patient data:', error),
    });

    this.patientFormGroup.get('preferredLanguage')!.valueChanges
      .pipe(startWith(''))
      .subscribe(value => this.filterLanguages(value || ''));

    this.patientFormGroup.get('relationship')!.valueChanges
      .pipe(startWith(''))
      .subscribe(value => this.filterRelationships(value || ''));

    // Subscribe to value changes for phone fields
    this.addPhoneFormatting('cellPhone');
    this.addPhoneFormatting('homePhone');
    this.addPhoneFormatting('familyPhone');
  }

  // Function to add formatting subscription
  private addPhoneFormatting(fieldName: string): void {
    this.patientFormGroup.get(fieldName)?.valueChanges.subscribe((value: string) => {
      if (value) {
        const formattedValue = this.validationService.formatPhoneNumber(value);
        this.patientFormGroup.get(fieldName)?.setValue(formattedValue, {emitEvent: false});
      }
    });
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  filterLanguages(value: string): void {
    const filterValue = value.toLowerCase();
    this.filteredLanguages = this.languagesValueSet.filter(option =>
      option.display.toLowerCase().includes(filterValue)
    );
  }

  filterRelationships(value: string): void {
    const filterValue = value.toLowerCase();
    this.filteredRelationships = this.relationshipOptions.filter(option =>
      option.display.toLowerCase().includes(filterValue)
    );
  }

  isInvalid(fieldName: string): boolean {
    const control = this.patientFormGroup.get(fieldName);
    return this.validationService.isInvalid(control);
  }

  getErrorMessage(fieldName: string): string {
    const control = this.patientFormGroup.get(fieldName);
    return this.validationService.getErrorMessage(control, fieldName);
  }
}
