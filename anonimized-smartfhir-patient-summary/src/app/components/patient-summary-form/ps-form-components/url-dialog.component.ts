import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from "@angular/material/form-field";
import { FormsModule } from "@angular/forms";
import { MatInputModule } from "@angular/material/input";
import { MatButtonModule } from "@angular/material/button";
import {CommonModule} from "@angular/common";

@Component({
  selector: 'app-url-dialog',
  template: `
    <h2 mat-dialog-title>Send FHIR Bundle</h2>
    <mat-dialog-content>
      <p>Do you want to send the generated FHIR Bundle to a FHIR server?</p>

      <mat-form-field style="width: 100%;" *ngIf="showInput">
        <mat-label>FHIR Server URL</mat-label>
        <input matInput [(ngModel)]="url" placeholder="Enter the FHIR server URL" />
      </mat-form-field>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button (click)="onCancel()">No</button>
      <button mat-button (click)="onYes()" color="primary">{{ showInput ? 'Send' : 'Yes' }}</button>
    </mat-dialog-actions>
  `,
  standalone: true,
  imports: [
    MatFormFieldModule,
    FormsModule,
    CommonModule,
    MatDialogModule,
    MatInputModule,
    MatButtonModule
  ],
  styles: [
    `
      mat-dialog-content {
        margin-top: 16px;
      }
    `
  ]
})
export class UrlDialogComponent {
  url: string = '';
  showInput = false;

  constructor(
    public dialogRef: MatDialogRef<UrlDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  onCancel(): void {
    this.dialogRef.close(null);
  }

  onYes(): void {
    if (!this.showInput) {
      this.showInput = true;
    } else {
      this.dialogRef.close(this.url);
    }
  }
}
