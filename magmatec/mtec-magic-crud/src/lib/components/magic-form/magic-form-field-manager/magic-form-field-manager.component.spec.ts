import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MagicFormFieldManagerComponent } from './magic-form-field-manager.component';

describe('MagicFormFieldManagerComponent', () => {
  let component: MagicFormFieldManagerComponent;
  let fixture: ComponentFixture<MagicFormFieldManagerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MagicFormFieldManagerComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MagicFormFieldManagerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
