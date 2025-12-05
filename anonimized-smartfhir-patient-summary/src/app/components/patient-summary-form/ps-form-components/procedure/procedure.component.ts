import {Component, Input, OnInit, OnDestroy} from '@angular/core';
import {AbstractControl, FormArray, FormBuilder, FormGroup, Validators} from '@angular/forms';
import {CommonModule} from '@angular/common';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {MatExpansionModule} from '@angular/material/expansion';
import {MatButtonModule} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import {ReactiveFormsModule} from '@angular/forms';
import {MatDatepickerModule} from '@angular/material/datepicker';
import {MatNativeDateModule} from '@angular/material/core';
import {Subscription} from 'rxjs';
import {PatientSummaryDataService} from '../../../../services/data/patient-summary-data.service';
import {ProcedureData} from '../../../../models/procedure-data';
import {MatTooltipModule} from "@angular/material/tooltip";

@Component({
  selector: 'app-procedures',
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
  templateUrl: './procedure.component.html',
  styleUrls: ['./procedure.component.scss']
})
export class ProceduresComponent implements OnInit, OnDestroy {

  @Input() parentForm!: FormGroup;
  showProcedureInfo = false;
  noteVisible: boolean[] = [];
  private subscription!: Subscription;

  constructor(private fb: FormBuilder, private patientDataService: PatientSummaryDataService) {
  }

  ngOnInit(): void {
    if (!this.parentForm.contains('procedures')) {
      const proceduresFormGroup = this.fb.group({
        procedures: this.fb.array([this.createProcedureFormGroup()])
      });
      this.parentForm.addControl('procedures', proceduresFormGroup);
    }

    this.subscription = this.patientDataService.getPatientSummaryData().subscribe({
      next: (data) => {
        if (data && data.procedureData) {
          this.setProcedureData(data.procedureData);
        }
      },
      error: (error) => {
        console.error('Error loading procedure data:', error);
      }
    });
  }

  get proceduresFormGroup(): FormGroup {
    return this.parentForm.get('procedures') as FormGroup;
  }

  get procedureFormArray(): FormArray {
    return this.proceduresFormGroup.get('procedures') as FormArray;
  }

  createProcedureFormGroup(): FormGroup {
    return this.fb.group({
      procedureId: [''],
      procedure: ['', Validators.required],
      datePerformed: [''],
      noteVisible: [false],
      note: ['']
    });
  }

  addProcedure(): void {
    // Add a new editable procedure line
    this.procedureFormArray.push(this.createProcedureFormGroup());
    this.noteVisible.push(false);
  }

  removeProcedure(index: number): void {
    this.procedureFormArray.removeAt(index);
    this.noteVisible.splice(index, 1);
  }

  toggleNoteVisibility(index: number): void {
    this.noteVisible[index] = !this.noteVisible[index];
  }

  toggleProcedureInfo(event: Event): void {
    event.stopPropagation();
    this.showProcedureInfo = !this.showProcedureInfo;
  }

  getNoteTooltip(control: AbstractControl): string {
    // Optionally ensure it's a FormGroup
    if (!(control instanceof FormGroup)) {
      // Fallback if it's not a FormGroup
      return 'Add a note about this procedure.';
    }

    const noteValue = control.get('note')?.value?.trim();
    return noteValue
      ? 'Edit the note for this procedure.'
      : 'Add a note about this procedure.';
  }

  setProcedureData(procedureData: ProcedureData[]): void {
    // Sort procedures: reverse chronological order, with unknown dates at the bottom
    const sortedProcedures = procedureData.sort((a, b) => {
      const dateA = a.datePerformed ? new Date(a.datePerformed).getTime() : 0;
      const dateB = b.datePerformed ? new Date(b.datePerformed).getTime() : 0;

      if (dateA === 0 && dateB === 0) return 0;
      if (dateA === 0) return 1;
      if (dateB === 0) return -1;

      return dateB - dateA;
    });

    // Clear existing form array
    while (this.procedureFormArray.length !== 0) {
      this.procedureFormArray.removeAt(0);
    }

    // Populate form array with sorted data
    sortedProcedures.forEach(procedure => {
      const procedureGroup = this.createProcedureFormGroup();
      procedureGroup.patchValue({
        procedureId: procedure.procedureId,
        procedure: procedure.procedure,
        datePerformed: procedure.datePerformed,
        note: procedure.note,
      });
      this.procedureFormArray.push(procedureGroup);
      this.noteVisible.push(!!procedure.note);
    });
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }
}
