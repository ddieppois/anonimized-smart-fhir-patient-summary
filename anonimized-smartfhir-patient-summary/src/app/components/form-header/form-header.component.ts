import {Component, EventEmitter, Input, Output} from '@angular/core';
import {MatToolbarModule} from '@angular/material/toolbar';
import {MatMenuModule} from '@angular/material/menu';
import {MatIconModule} from '@angular/material/icon';
import {DatePipe, UpperCasePipe} from '@angular/common';

@Component({
  selector: 'app-form-header',
  imports: [
    MatToolbarModule,
    MatIconModule,
    MatMenuModule,
    UpperCasePipe,
    DatePipe
  ],
  templateUrl: './form-header.component.html',
  styleUrl: './form-header.component.scss'
})
export class FormHeaderComponent {
  @Input() patientFullName!: string;
  @Input() patientPhn!: string;
  @Input() age?: number;
  @Input() dob?: string | Date;
  @Input() gender?: string;

  @Output() generatePdf = new EventEmitter<'PORTRAIT'>();
  @Output() loadTestPatient = new EventEmitter<void>();
  @Output() openSearchDialog = new EventEmitter<void>();

}
