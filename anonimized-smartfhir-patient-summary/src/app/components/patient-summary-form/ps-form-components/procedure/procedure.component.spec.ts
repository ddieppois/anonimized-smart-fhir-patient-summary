import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProceduresComponent } from './procedure.component';

describe('ProcedureComponent', () => {
  let component: ProceduresComponent;
  let fixture: ComponentFixture<ProceduresComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProceduresComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProceduresComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
