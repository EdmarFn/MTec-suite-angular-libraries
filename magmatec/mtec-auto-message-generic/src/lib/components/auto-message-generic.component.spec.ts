import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AutoMessageGenericComponent } from './auto-message-generic.component';

describe('MensagensComponent', () => {
  let component: AutoMessageGenericComponent;
  let fixture: ComponentFixture<AutoMessageGenericComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AutoMessageGenericComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AutoMessageGenericComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
