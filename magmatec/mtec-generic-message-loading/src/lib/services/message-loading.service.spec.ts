import { TestBed, inject } from '@angular/core/testing';

import { MessageLoadingService } from './message-loading.service';

describe('MessageLoadingService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MessageLoadingService]
    });
  });

  it('should be created', inject([MessageLoadingService], (service: MessageLoadingService) => {
    expect(service).toBeTruthy();
  }));
});
