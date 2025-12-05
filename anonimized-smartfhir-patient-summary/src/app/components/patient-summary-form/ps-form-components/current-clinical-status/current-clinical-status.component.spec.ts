import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CurrentClinicalStatusComponent } from './current-clinical-status.component';

describe('CurrentClinicalStatusComponent', () => {
  let component: CurrentClinicalStatusComponent;
  let fixture: ComponentFixture<CurrentClinicalStatusComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CurrentClinicalStatusComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CurrentClinicalStatusComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
