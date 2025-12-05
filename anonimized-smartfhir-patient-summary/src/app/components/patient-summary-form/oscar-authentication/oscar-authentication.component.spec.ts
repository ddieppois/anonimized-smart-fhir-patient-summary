import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OscarAuthenticationComponent } from './oscar-authentication.component';

describe('OscarAuthenticationComponent', () => {
  let component: OscarAuthenticationComponent;
  let fixture: ComponentFixture<OscarAuthenticationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OscarAuthenticationComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(OscarAuthenticationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
