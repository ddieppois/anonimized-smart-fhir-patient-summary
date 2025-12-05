import {Component, Input, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, ReactiveFormsModule} from '@angular/forms';
import {MatExpansionModule} from '@angular/material/expansion';
import {MatInputModule} from '@angular/material/input';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatButtonModule} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import {CommonModule} from '@angular/common';
import {PatientSummaryResponse} from '../../../../models/patient-summary-response';
import {CurrentClinicalStatusData} from '../../../../models/current-clinical-status-data';
import {PatientSummaryDataService} from '../../../../services/data/patient-summary-data.service';

@Component({
  selector: 'app-current-clinical-status',
  standalone: true,
  imports: [
    CommonModule,
    MatFormFieldModule,
    MatInputModule,
    MatExpansionModule,
    MatButtonModule,
    MatIconModule,
    ReactiveFormsModule
  ],
  templateUrl: './current-clinical-status.component.html',
  styleUrls: ['./current-clinical-status.component.scss']
})
export class CurrentClinicalStatusComponent implements OnInit {
  @Input() parentForm!: FormGroup;
  clinicalStatusFormGroup!: FormGroup;

  showDescription = false;

  constructor(
    private fb: FormBuilder,
    private patientDataService: PatientSummaryDataService
  ) {
  }

  ngOnInit(): void {
    // Initialize the form group
    this.clinicalStatusFormGroup = this.fb.group({
      note: ['']
    });

    // Attach this form group to the parent form
    this.parentForm.setControl('currentClinicalStatus', this.clinicalStatusFormGroup);

    // Fetch patient summary data and concatenate the clinical status notes
    this.patientDataService.getPatientSummaryData().subscribe({
      next: (data: PatientSummaryResponse | null) => {
        if (data?.currentClinicalStatusData) {
          this.populateNotes(data.currentClinicalStatusData);
        } else {
          console.warn('No current clinical status data available.');
        }
      },
      error: (error) => {
        console.error('Error fetching patient summary data:', error);
      }
    });
  }

  /**
   * Concatenate all clinical status notes into a multi-line string.
   * @param clinicalStatusData List of current clinical status observations.
   */
  private populateNotes(clinicalStatusData: CurrentClinicalStatusData[] | null): void {
    if (!clinicalStatusData || clinicalStatusData.length === 0) {
      console.warn('Empty or null clinical status data provided.');
      return;
    }

    const concatenatedNotes = clinicalStatusData
      .filter(status => status?.note) // Null-safe check for status and note
      .map(status => status.note)
      .join('\n'); // Concatenate with line breaks

    this.clinicalStatusFormGroup.patchValue({note: concatenatedNotes});
  }

  toggleDescription(event: Event): void {
    event.stopPropagation(); // Prevent the panel from toggling
    this.showDescription = !this.showDescription;
  }
}
