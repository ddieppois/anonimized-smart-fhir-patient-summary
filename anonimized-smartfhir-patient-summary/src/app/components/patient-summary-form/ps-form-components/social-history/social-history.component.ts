import {Component, Input, OnInit, OnDestroy} from '@angular/core';
import {FormBuilder, FormGroup, ReactiveFormsModule} from '@angular/forms';
import {CommonModule} from '@angular/common';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {MatExpansionModule} from '@angular/material/expansion';
import {MatButtonModule} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import {PatientSummaryDataService} from '../../../../services/data/patient-summary-data.service';
import {SocialHistoryData} from '../../../../models/social-history-data';
import {Subscription} from 'rxjs';
import {MatTooltipModule} from "@angular/material/tooltip";

@Component({
  selector: 'app-social-history',
  standalone: true,
  imports: [
    CommonModule,
    MatFormFieldModule,
    MatInputModule,
    MatExpansionModule,
    MatButtonModule,
    MatIconModule,
    ReactiveFormsModule,
    MatTooltipModule
  ],
  templateUrl: './social-history.component.html',
  styleUrls: ['./social-history.component.scss']
})
export class SocialHistoryComponent implements OnInit, OnDestroy {
  @Input() parentForm!: FormGroup;
  socialHistoryForm!: FormGroup;

  showSocialHistoryInfo = false;
  showRisksNote = false;
  private subscription!: Subscription;

  constructor(
    private fb: FormBuilder,
    private patientDataService: PatientSummaryDataService
  ) {
  }

  ngOnInit(): void {
    // Initialize the form group
    this.socialHistoryForm = this.fb.group({
      observationId: [''],
      smoking: [''],
      etoh: [''],
      risksNote: ['']
    });

    // Set the control in the parent form
    this.parentForm.setControl('socialHistory', this.socialHistoryForm);

    // Subscribe to patient summary data to fetch social history
    this.subscription = this.patientDataService.getPatientSummaryData().subscribe({
      next: (data) => {
        if (data?.socialHistoryData) {
          this.populateSocialHistoryForm(data.socialHistoryData);
        }
      },
      error: (error) => {
        console.error('Error fetching social history data:', error);
      }
    });
  }

  toggleSocialHistoryInfo(event: Event): void {
    event.stopPropagation();
    this.showSocialHistoryInfo = !this.showSocialHistoryInfo;
  }

  toggleViewRisks(): void {
    this.showRisksNote = !this.showRisksNote;
  }

  /**
   * Populate the social history form fields:
   * - `smoking`: Contains concatenated `text` values for `SMOKING_STATUS`.
   * - `etoh`: Contains concatenated `text` values for `ALCOHOL_USE`.
   * - `risksNote`: Contains concatenated `note` values for both `SMOKING_STATUS` and `ALCOHOL_USE`.
   * @param data SocialHistoryData array
   */
  private populateSocialHistoryForm(data: SocialHistoryData[]): void {
    const smokingTexts: string[] = [];
    const alcoholTexts: string[] = [];
    const allNotes: string[] = [];

    data.forEach((entry) => {
      if (entry?.socialHistoryType && entry.text) {
        switch (entry.socialHistoryType) {
          case 'SMOKING_STATUS':
            smokingTexts.push(entry.text);
            break;
          case 'ALCOHOL_USE':
            alcoholTexts.push(entry.text);
            break;
        }
      }

      if (entry?.note) {
        allNotes.push(entry.note);
      }
    });

    // Update the form fields with concatenated values
    this.socialHistoryForm.patchValue({
      smoking: smokingTexts.length ? smokingTexts.join('\n') : '',
      etoh: alcoholTexts.length ? alcoholTexts.join('\n') : '',
      risksNote: allNotes.length ? allNotes.join('\n') : ''
    });

    this.showRisksNote = !!allNotes.length;
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }
}
