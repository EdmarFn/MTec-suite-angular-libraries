import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import {DialogModule} from 'primeng/dialog';
import { GenericMessageLoadingComponent } from './components/generic-message-loading/generic-message-loading.component';
import {ToastModule} from 'primeng/toast';
@NgModule({
  imports: [
    CommonModule,
    DialogModule,
    ToastModule
  ],
  declarations: [GenericMessageLoadingComponent],
  // providers: [MessageService,
  // {
  //   provide: Http,
  //   useFactory: getFactoryHttpService,
  //   deps: [XHRBackend, RequestOptions]
  // }],
  exports: [GenericMessageLoadingComponent]
})
export class GenericMessageLoadingModule { }
