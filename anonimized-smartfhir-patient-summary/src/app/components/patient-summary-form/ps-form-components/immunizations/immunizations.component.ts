import {Component, Input, OnDestroy, OnInit} from '@angular/core';
import {FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {CommonModule} from '@angular/common';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {MatExpansionModule} from '@angular/material/expansion';
import {MatButtonModule} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import {MatDatepickerModule} from '@angular/material/datepicker';
import {MatNativeDateModule} from '@angular/material/core';
import {Subscription} from 'rxjs';
import {PatientSummaryDataService} from '../../../../services/data/patient-summary-data.service';
import {ImmunizationData} from '../../../../models/immunization-data';
import {MatTooltipModule} from "@angular/material/tooltip";
import {PatientSummaryResponse} from "../../../../models/patient-summary-response";

@Component({
  selector: 'app-immunizations',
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
    MatNativeDateModule,
    MatTooltipModule
  ],
  templateUrl: './immunizations.component.html',
  styleUrls: ['./immunizations.component.scss']
})
export class ImmunizationsComponent implements OnInit, OnDestroy {

  @Input() parentForm!: FormGroup;
  private subscription!: Subscription;

  constructor(private fb: FormBuilder, private patientDataService: PatientSummaryDataService) {
  }

  ngOnInit(): void {
    if (!this.parentForm.contains('immunizations')) {
      const immunizationsFormGroup = this.fb.group({
        immunizations: this.fb.array([this.createImmunizationFormGroup()]),
        note: ['']
      });
      this.parentForm.addControl('immunizations', immunizationsFormGroup);
    }

    this.subscription = this.patientDataService.getPatientSummaryData().subscribe({
      next: (data) => {
        if (data) {
          this.setImmunizationData(data);
        }
      },
      error: (error) => {
        console.error('Error loading immunization data:', error);
      }
    });
  }

  get immunizationsFormGroup(): FormGroup {
    return this.parentForm.get('immunizations') as FormGroup;
  }

  get immunizationsFormArray(): FormArray {
    return this.immunizationsFormGroup.get('immunizations') as FormArray;
  }

  createImmunizationFormGroup(): FormGroup {
    return this.fb.group({
      immunizationId: [''],
      agent: ['', Validators.required],
      dateAdministered: ['', Validators.required]
    });
  }

  addImmunization(): void {
    this.immunizationsFormArray.push(this.createImmunizationFormGroup());
  }

  removeImmunization(index: number): void {
    this.immunizationsFormArray.removeAt(index);
  }

  /**
   * Set the immunization data in the form
   * @param patientSummaryResponse - The PatientSummaryResponse object containing immunization data
   */
  setImmunizationData(patientSummaryResponse: PatientSummaryResponse): void {
    if (
      !patientSummaryResponse ||
      !patientSummaryResponse.immunizationData ||
      !patientSummaryResponse.immunizationData.immunizationDataList
    ) {
      return;
    }

    // Clear any existing data in the form array
    while (this.immunizationsFormArray.length !== 0) {
      this.immunizationsFormArray.removeAt(0);
    }

    patientSummaryResponse.immunizationData.immunizationDataList.forEach(
      (immunization: ImmunizationData) => {
        const immunizationGroup = this.createImmunizationFormGroup();
        immunizationGroup.patchValue({
          immunizationId: immunization.immunizationId,
          agent: immunization.agent,
          dateAdministered: immunization.dateAdministered
        });
        this.immunizationsFormArray.push(immunizationGroup);
      }
    );

  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }
}
