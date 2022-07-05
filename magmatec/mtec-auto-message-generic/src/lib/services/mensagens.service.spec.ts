import { TestBed, inject } from '@angular/core/testing';

import { MensagensAutoMessageService } from './mensagens-auto-message.service';

describe('MensagensAutoMessageService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MensagensAutoMessageService]
    });
  });

  it('should be created', inject([MensagensAutoMessageService], (service: MensagensAutoMessageService) => {
    expect(service).toBeTruthy();
  }));
});
