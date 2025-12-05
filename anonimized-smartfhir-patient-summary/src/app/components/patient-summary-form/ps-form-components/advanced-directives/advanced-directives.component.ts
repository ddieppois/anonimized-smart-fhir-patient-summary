import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { PatientSummaryDataService } from '../../../../services/data/patient-summary-data.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-advanced-directives',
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
  templateUrl: './advanced-directives.component.html',
  styleUrls: ['./advanced-directives.component.scss']
})
export class AdvancedDirectivesComponent implements OnInit, OnDestroy {
  @Input() parentForm!: FormGroup;
  private subscription!: Subscription;
  showAdvancedDirectivesDescription = false;


  constructor(
    private fb: FormBuilder,
    private patientDataService: PatientSummaryDataService
  ) {}

  ngOnInit(): void {
    const advancedDirectivesFormGroup = this.fb.group({
      note: ['']
    });

    // Attach the control to the parent form
    this.parentForm.setControl('advancedDirectives', advancedDirectivesFormGroup);

    // Subscribe to patient summary data service to fetch advanced directives data
    this.subscription = this.patientDataService.getPatientSummaryData().subscribe({
      next: (data) => {
        if (data?.advancedDirectivesData) {
          this.advancedDirectivesFormGroup.patchValue({ note: data.advancedDirectivesData });
        }
      },
      error: (error) => {
        console.error('Error fetching advanced directives data:', error);
      }
    });
  }

  get advancedDirectivesFormGroup(): FormGroup {
    return this.parentForm.get('advancedDirectives') as FormGroup;
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  toggleAdvancedDirectivesDescription(event: Event) {
    event.stopPropagation();
    this.showAdvancedDirectivesDescription = !this.showAdvancedDirectivesDescription;
  }
}
