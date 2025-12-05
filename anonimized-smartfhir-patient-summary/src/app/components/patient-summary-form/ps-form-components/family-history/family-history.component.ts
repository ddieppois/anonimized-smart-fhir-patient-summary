import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatExpansionModule } from '@angular/material/expansion';
import { ReactiveFormsModule } from '@angular/forms';
import { PatientSummaryDataService } from '../../../../services/data/patient-summary-data.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-family-history',
  standalone: true,
  imports: [
    CommonModule,
    MatFormFieldModule,
    MatInputModule,
    MatExpansionModule,
    ReactiveFormsModule
  ],
  templateUrl: './family-history.component.html',
  styleUrls: ['./family-history.component.scss']
})
export class FamilyHistoryComponent implements OnInit, OnDestroy {
  @Input() parentForm!: FormGroup;
  private subscription!: Subscription;

  constructor(
    private fb: FormBuilder,
    private patientDataService: PatientSummaryDataService
  ) {}

  ngOnInit(): void {
    const familyHistoryFormGroup = this.fb.group({
      notes: ['']
    });

    // Attach the control to the parent form
    this.parentForm.setControl('familyHistory', familyHistoryFormGroup);

    // Subscribe to patient summary data service to fetch family history
    this.subscription = this.patientDataService.getPatientSummaryData().subscribe({
      next: (data) => {
        if (data?.familyHistoryData) {
          this.familyHistoryFormGroup.patchValue({ notes: data.familyHistoryData });
        }
      },
      error: (error) => {
        console.error('Error fetching family history data:', error);
      }
    });
  }

  get familyHistoryFormGroup(): FormGroup {
    return this.parentForm.get('familyHistory') as FormGroup;
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }
}
