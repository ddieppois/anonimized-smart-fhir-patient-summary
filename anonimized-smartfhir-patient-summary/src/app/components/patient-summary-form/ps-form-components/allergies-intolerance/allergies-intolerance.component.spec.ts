import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AllergiesIntoleranceComponent } from './allergies-intolerance.component';

describe('AllergiesIntoleranceComponent', () => {
  let component: AllergiesIntoleranceComponent;
  let fixture: ComponentFixture<AllergiesIntoleranceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AllergiesIntoleranceComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AllergiesIntoleranceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
