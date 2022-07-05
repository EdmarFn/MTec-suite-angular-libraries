import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AutoMessageGenericToServiceComponent } from './auto-message-generic-to-service.component';

describe('AutoMessageGenericToServiceComponent', () => {
  let component: AutoMessageGenericToServiceComponent;
  let fixture: ComponentFixture<AutoMessageGenericToServiceComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AutoMessageGenericToServiceComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AutoMessageGenericToServiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
