import { TestBed } from '@angular/core/testing';

import { PhsaAuthenticationService } from './phsa-authentication.service';

describe('PhsaAuthenticationService', () => {
  let service: PhsaAuthenticationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PhsaAuthenticationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
