import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ReactiveFormsModule } from '@angular/forms';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatNativeDateModule } from '@angular/material/core';
import { Subscription } from 'rxjs';
import { PatientSummaryDataService } from '../../../../services/data/patient-summary-data.service';
import { MedicationData } from '../../../../models/medication-data';
import {MatTooltipModule} from "@angular/material/tooltip";

@Component({
  selector: 'app-prescribed-medications',
  standalone: true,
  imports: [
    CommonModule,
    MatFormFieldModule,
    MatInputModule,
    MatExpansionModule,
    MatButtonModule,
    MatIconModule,
    MatDatepickerModule,
    ReactiveFormsModule,
    MatCheckboxModule,
    MatNativeDateModule,
    MatTooltipModule
  ],
  templateUrl: './prescribed-medications.component.html',
  styleUrls: ['./prescribed-medications.component.scss']
})
export class PrescribedMedicationsComponent implements OnInit, OnDestroy {
  @Input() parentForm!: FormGroup;
  private subscription!: Subscription;
  showMedicationInfo = false;

  constructor(private fb: FormBuilder, private patientDataService: PatientSummaryDataService) {}

  ngOnInit(): void {
    const medicationsFormGroup = this.fb.group({
      medications: this.fb.array([this.createMedicationFormGroup()]),
      blisterPack: [false],
      note: ['']
    });

    this.parentForm.setControl('prescribedMedications', medicationsFormGroup);

    this.subscription = this.patientDataService.getPatientSummaryData().subscribe({
      next: (data) => {
        if (data && data.medicationData) {
          this.setMedicationsData(data.medicationData);
        }
      },
      error: (error) => {
        console.error('Error loading prescribed medications data:', error);
      }
    });
  }

  get medicationsFormGroup(): FormGroup {
    return this.parentForm.get('prescribedMedications') as FormGroup;
  }

  get medicationsFormArray(): FormArray {
    return this.medicationsFormGroup.get('medications') as FormArray;
  }

  toggleMedicationInfo(event: Event): void {
    event.stopPropagation();
    this.showMedicationInfo = !this.showMedicationInfo;
  }

  createMedicationFormGroup(): FormGroup {
    return this.fb.group({
      medicationId: [''],
      medication: ['', Validators.required],
      din: [''],
      display: [''],
      dose: ['', [Validators.required, Validators.pattern(/^\d+$/)]],
      route: ['', Validators.required],
      unit: ['', Validators.required],
      frequency: ['', Validators.required],
      prn: [false],
      blisterPack: [false],
      indication: [''],
      startDate: ['', Validators.required],
      endDate: ['']
    });
  }

  addMedication(): void {
    this.medicationsFormArray.push(this.createMedicationFormGroup());
  }

  removeMedication(index: number): void {
    this.medicationsFormArray.removeAt(index);
  }

  setMedicationsData(medicationData: MedicationData): void {
    // Clear the existing form array
    while (this.medicationsFormArray.length !== 0) {
      this.medicationsFormArray.removeAt(0);
    }

    const today = new Date();

    // Separate medications into future/current and past
    const futureMeds = medicationData.medicationStatementList.filter(med => {
      // Consider medication as current if there's no end date
      // or if the end date is today or later.
      return !med.endDate || new Date(med.endDate) >= today;
    });
    const pastMeds = medicationData.medicationStatementList.filter(med => {
      return med.endDate && new Date(med.endDate) < today;
    });

    // Sort each group by start date in descending order
    futureMeds.sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());
    pastMeds.sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());

    // Combine the two lists: future/current medications first, then past medications
    const sortedMeds = [...futureMeds, ...pastMeds];

    // Populate the form array with the sorted medications, applying text transformation
    sortedMeds.forEach(medicationStatement => {
      // Transform values: Medication name -> uppercase, Unit & Route -> lowercase
      const medName = medicationStatement.medication ? medicationStatement.medication.toUpperCase() : '';
      const unit = medicationStatement.unit ? medicationStatement.unit.toLowerCase() : '';
      const route = medicationStatement.route ? medicationStatement.route.toLowerCase() : '';

      const medicationGroup = this.createMedicationFormGroup();
      medicationGroup.patchValue({
        medicationId: medicationStatement.medicationId,
        medication: medName,
        din: medicationStatement.din,
        display: medicationStatement.display,
        dose: medicationStatement.dose,
        unit: unit,
        frequency: medicationStatement.frequency,
        prn: medicationStatement.prn,
        indication: medicationStatement.indication,
        startDate: medicationStatement.startDate,
        endDate: medicationStatement.endDate,
        route: route
      });
      this.medicationsFormArray.push(medicationGroup);
    });

    // Patch the blisterPack and note fields
    this.medicationsFormGroup.patchValue({
      blisterPack: medicationData.blisterPack || false,
      note: medicationData.note || ''
    });
  }

  get currentMedications(): FormGroup[] {
    const today = new Date();
    return (this.medicationsFormArray.controls as FormGroup[]).filter(control => {
      const endDate = control.get('endDate')?.value;
      return !endDate || new Date(endDate) >= today;
    });
  }

  get pastMedications(): FormGroup[] {
    const today = new Date();
    return (this.medicationsFormArray.controls as FormGroup[]).filter(control => {
      const endDate = control.get('endDate')?.value;
      return endDate && new Date(endDate) < today;
    });
  }

  medicationIndex(control: FormGroup): number {
    return this.medicationsFormArray.controls.indexOf(control);
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  onMedicationNameInput(event: Event, index: number): void {
    const input = event.target as HTMLInputElement;
    const uppercaseValue = input.value.toUpperCase();

    // Update the input's displayed text
    input.value = uppercaseValue;

    // Update the FormControl in the FormArray
    const medicationGroup = this.medicationsFormArray.at(index) as FormGroup;
    medicationGroup.get('medication')?.setValue(uppercaseValue, { emitEvent: false });
  }

  onUnitInput(event: Event, index: number): void {
    const input = event.target as HTMLInputElement;
    const lowercaseValue = input.value.toLowerCase();

    // Update the input's displayed text
    input.value = lowercaseValue;

    // Update the FormControl
    const medicationGroup = this.medicationsFormArray.at(index) as FormGroup;
    medicationGroup.get('unit')?.setValue(lowercaseValue, { emitEvent: false });
  }

  onRouteInput(event: Event, index: number): void {
    const input = event.target as HTMLInputElement;
    const lowercaseValue = input.value.toLowerCase();

    // Update the input's displayed text
    input.value = lowercaseValue;

    // Update the FormControl
    const medicationGroup = this.medicationsFormArray.at(index) as FormGroup;
    medicationGroup.get('route')?.setValue(lowercaseValue, { emitEvent: false });
  }

}
