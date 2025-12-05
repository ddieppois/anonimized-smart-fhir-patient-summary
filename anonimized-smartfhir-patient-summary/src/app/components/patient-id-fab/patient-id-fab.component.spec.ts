import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientIdFabComponent } from './patient-id-fab.component';

describe('PatientIdFabComponent', () => {
  let component: PatientIdFabComponent;
  let fixture: ComponentFixture<PatientIdFabComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PatientIdFabComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(PatientIdFabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
