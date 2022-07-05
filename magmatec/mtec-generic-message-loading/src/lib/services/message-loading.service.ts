import { Injectable, EventEmitter } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler } from '@angular/common/http';
import { finalize } from 'rxjs/operators';
@Injectable({
  providedIn: 'root'
})
export class MessageLoadingService implements HttpInterceptor {
  public jaTemAlguemAcessado = false;
  constructor() { }
  private totalRequests = 0;
  private eventEmitter: EventEmitter<boolean> = new EventEmitter();
  intercept(request: HttpRequest<any>, next: HttpHandler) {
    this.totalRequests++;
    this.eventEmitter.emit(true);
    return next.handle(request).pipe(
      finalize(() => {
        this.totalRequests--;
        if (this.totalRequests === 0) {
          this.eventEmitter.emit(false);
        }
      })
    );
  }

  getEventEmitter(): EventEmitter<boolean> {
    return this.eventEmitter;
  }

}
