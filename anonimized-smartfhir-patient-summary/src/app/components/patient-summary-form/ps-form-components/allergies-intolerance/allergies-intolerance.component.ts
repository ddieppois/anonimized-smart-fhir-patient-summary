import {Component, Input, OnInit, OnDestroy} from '@angular/core';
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
import {AllergyIntoleranceData} from '../../../../models/allergy-intolerance-data';
import {MatTooltipModule} from "@angular/material/tooltip";

@Component({
  selector: 'app-allergies-intolerance',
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
  templateUrl: './allergies-intolerance.component.html',
  styleUrls: ['./allergies-intolerance.component.scss']
})
export class AllergiesIntoleranceComponent implements OnInit, OnDestroy {
  @Input() parentForm!: FormGroup;
  private subscription!: Subscription;

  constructor(
    private fb: FormBuilder,
    private patientDataService: PatientSummaryDataService
  ) {
  }

  ngOnInit(): void {
    if (!this.parentForm.contains('allergiesIntolerance')) {
      const allergiesFormGroup = this.fb.group({
        allergies: this.fb.array([this.createAllergyFormGroup()])
      });
      this.parentForm.addControl('allergiesIntolerance', allergiesFormGroup);
    }

    this.subscription = this.patientDataService.getPatientSummaryData().subscribe({
      next: (data) => {
        if (data && data.allergiesIntoleranceData) {
          this.setAllergiesData(data.allergiesIntoleranceData);
        }
      },
      error: (error) => {
        console.error('Error loading allergies data:', error);
      }
    });
  }

  get allergiesFormGroup(): FormGroup {
    return this.parentForm.get('allergiesIntolerance') as FormGroup;
  }

  get allergiesFormArray(): FormArray {
    return this.allergiesFormGroup.get('allergies') as FormArray;
  }

  createAllergyFormGroup(): FormGroup {
    return this.fb.group({
      id: [''],
      allergen: ['', Validators.required],
      reaction: [''],
      dateIdentified: ['']
    });
  }

  addAllergy(): void {
    this.allergiesFormArray.push(this.createAllergyFormGroup());
  }

  removeAllergy(index: number): void {
    this.allergiesFormArray.removeAt(index);
  }

  setAllergiesData(allergiesData: AllergyIntoleranceData[]): void {
    // Clear existing form array
    while (this.allergiesFormArray.length !== 0) {
      this.allergiesFormArray.removeAt(0);
    }

    // Populate form array with data
    allergiesData.forEach(allergy => {
      const allergyGroup = this.createAllergyFormGroup();
      allergyGroup.patchValue({
        id: allergy.id,
        allergen: allergy.allergen,
        reaction: allergy.reaction,
        dateIdentified: allergy.dateIdentified
      });
      this.allergiesFormArray.push(allergyGroup);
    });
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }
}
