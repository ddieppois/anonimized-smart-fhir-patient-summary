import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientSummaryFormComponent } from './patient-summary-form.component';

describe('PatientSummaryFormComponent', () => {
  let component: PatientSummaryFormComponent;
  let fixture: ComponentFixture<PatientSummaryFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PatientSummaryFormComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(PatientSummaryFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
