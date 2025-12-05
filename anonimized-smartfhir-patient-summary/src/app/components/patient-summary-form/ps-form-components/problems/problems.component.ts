import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import {AbstractControl, FormArray, FormBuilder, FormGroup, Validators} from '@angular/forms';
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
import { ProblemData } from '../../../../models/problem-data';
import {MatTooltipModule} from "@angular/material/tooltip";
import {MatDialog} from "@angular/material/dialog";
import {ConfirmDialogComponent, ConfirmDialogData} from "../confirm-deletion.component";

@Component({
  selector: 'app-problems',
  standalone: true,
  imports: [
    CommonModule,
    MatFormFieldModule,
    MatInputModule,
    MatExpansionModule,
    MatButtonModule,
    MatIconModule,
    MatDatepickerModule,
    MatCheckboxModule,
    ReactiveFormsModule,
    MatNativeDateModule,
    MatTooltipModule
  ],
  templateUrl: './problems.component.html',
  styleUrls: ['./problems.component.scss']
})
export class ProblemsComponent implements OnInit, OnDestroy {

  @Input() parentForm!: FormGroup;
  showProblemInfo = false;
  private subscription!: Subscription;
  noteVisible: boolean[] = [];

  constructor(private fb: FormBuilder, private patientDataService: PatientSummaryDataService, private dialog:MatDialog) {}

  ngOnInit(): void {
    if (!this.parentForm.contains('problems')) {
      const problemsFormGroup = this.fb.group({
        problems: this.fb.array([this.createProblemFormGroup()])
      });

      this.parentForm.addControl('problems', problemsFormGroup);
    }

    this.subscription = this.patientDataService.getPatientSummaryData().subscribe({
      next: (data) => {
        if (data && data.problemData) {
          this.setProblemData(data.problemData);
        }
      },
      error: (error) => {
        console.error('Error loading problems data:', error);
      }
    });
  }

  get problemsFormGroup(): FormGroup {
    return this.parentForm.get('problems') as FormGroup;
  }

  get problemFormArray(): FormArray {
    return this.problemsFormGroup.get('problems') as FormArray;
  }

  createProblemFormGroup(): FormGroup {
    return this.fb.group({
      conditionId: [''],
      problem: ['', Validators.required],
      onsetDate: [''],
      noteVisible: [false],
      note: [''],
      active: [false]
    });
  }

  confirmRemove(index: number): void {
    const ref = this.dialog.open<ConfirmDialogComponent, ConfirmDialogData, boolean>(
      ConfirmDialogComponent,
      {
        width: '350px',
        data: { message: 'Are you sure you want to remove this entry?' }
      }
    );

    ref.afterClosed().subscribe(confirmed => {
      console.log(confirmed);
      if (confirmed === true) {
        this.removeProblem(index);
      }
    });
  }

  addProblem(): void {
    // Add a new editable problem line
    this.problemFormArray.push(this.createProblemFormGroup());
    this.noteVisible.push(false);
  }

  removeProblem(index: number): void {
    this.problemFormArray.removeAt(index);
    this.noteVisible.splice(index, 1);
  }

  toggleNoteVisibility(index: number): void {
    this.noteVisible[index] = !this.noteVisible[index];
  }

  toggleProblemInfo(event: Event): void {
    event.stopPropagation();
    this.showProblemInfo = !this.showProblemInfo;
  }

  setProblemData(problemsData: ProblemData[]): void {
    const sortedProblems = problemsData.sort((a, b) => {
      // First sort by active (active = true should come first)
      if (a.active && !b.active) return -1;
      if (!a.active && b.active) return 1;

      // Then sort by onset date (descending)
      const dateA = a.onsetDate ? new Date(a.onsetDate).getTime() : 0;
      const dateB = b.onsetDate ? new Date(b.onsetDate).getTime() : 0;
      return dateB - dateA;
    });

    // Clear existing form array
    while (this.problemFormArray.length !== 0) {
      this.problemFormArray.removeAt(0);
    }

    // Populate form array with sorted data
    sortedProblems.forEach(problem => {
      const problemGroup = this.createProblemFormGroup();
      problemGroup.patchValue({
        conditionId: problem.conditionId,
        problem: problem.problem,
        onsetDate: problem.onsetDate,
        note: problem.note,
        active: problem.active
      });
      this.problemFormArray.push(problemGroup);
      this.noteVisible.push(!!problem.note);
    });
  }

  getNoteTooltip(control: AbstractControl): string {
    const noteValue = control.get('note')?.value?.trim();
    return noteValue
      ? 'Edit the note for this problem.'
      : 'Add a note to this problem.';
  }


  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }
}
