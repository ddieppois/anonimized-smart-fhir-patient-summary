import { Component, EventEmitter, Output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import {MatTooltipModule} from "@angular/material/tooltip";

@Component({
  selector: 'app-patient-id-fab',
  standalone: true,
  imports: [
    MatIconModule,
    MatFormFieldModule,
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatInputModule,
    MatTooltipModule
  ],
  templateUrl: './patient-id-fab.component.html',
  styleUrls: ['./patient-id-fab.component.css']
})
export class PatientIdFabComponent {
  @Output() patientIdChange = new EventEmitter<string>();
  showDialog = false;
  patientId: string = '';

  openPatientIdDialog(): void {
    this.showDialog = true;
  }

  closeDialog(): void {
    this.showDialog = false;
  }

  confirmPatientId(): void {
    if (this.patientId) {
      this.patientIdChange.emit(this.patientId);
      this.closeDialog();
    }
  }
}
