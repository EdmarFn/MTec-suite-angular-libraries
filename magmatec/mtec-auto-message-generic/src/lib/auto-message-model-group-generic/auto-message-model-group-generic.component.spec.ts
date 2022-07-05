import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AutoMessageModelGroupGenericComponent } from './auto-message-model-group-generic.component';

describe('AutoMessageModelGroupGenericComponent', () => {
  let component: AutoMessageModelGroupGenericComponent;
  let fixture: ComponentFixture<AutoMessageModelGroupGenericComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AutoMessageModelGroupGenericComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AutoMessageModelGroupGenericComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
