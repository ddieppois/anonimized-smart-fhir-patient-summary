import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HealthRecordTrusteeComponent } from './health-record-trustee.component';

describe('HealthRecordTrusteeComponent', () => {
  let component: HealthRecordTrusteeComponent;
  let fixture: ComponentFixture<HealthRecordTrusteeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HealthRecordTrusteeComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(HealthRecordTrusteeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
