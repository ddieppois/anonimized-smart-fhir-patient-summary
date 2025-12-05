import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PhsaOAuthComponent } from './phsa-oauth.component';

describe('PhsaOAuthComponent', () => {
  let component: PhsaOAuthComponent;
  let fixture: ComponentFixture<PhsaOAuthComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PhsaOAuthComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(PhsaOAuthComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
