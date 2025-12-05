import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdvancedDirectivesComponent } from './advanced-directives.component';

describe('AdvancedDirectivesComponent', () => {
  let component: AdvancedDirectivesComponent;
  let fixture: ComponentFixture<AdvancedDirectivesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdvancedDirectivesComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AdvancedDirectivesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
