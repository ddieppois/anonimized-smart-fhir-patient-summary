import { TestBed } from '@angular/core/testing';

import { PatientSummaryDataService } from './patient-summary-data.service';

describe('PatientDataService', () => {
  let service: PatientSummaryDataService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PatientSummaryDataService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
