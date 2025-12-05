import {Component} from '@angular/core';
import {RouterOutlet} from '@angular/router';
import {PatientSummaryFormComponent} from "./components/patient-summary-form/patient-summary-form.component";

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'phsa-lra-smartfhir-patient-summary';
}
