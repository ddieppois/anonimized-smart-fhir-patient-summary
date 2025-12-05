import { TestBed } from '@angular/core/testing';

import { HapiValueSetExpanderService } from './hapi-value-set-expander.service';

describe('HapiValueSetExpanderService', () => {
  let service: HapiValueSetExpanderService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(HapiValueSetExpanderService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
