// import { NgModule } from '@angular/core';
// import { AutoMessageGenericComponent } from './components/auto-message-generic.component';

// @NgModule({
//   imports: [
//   ],
//   declarations: [AutoMessageGenericComponent],
//   exports: [AutoMessageGenericComponent]
// })
// export class AutoMessageGenericModule { }


import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MensagensAutoMessageService } from './services/mensagens-auto-message.service';
import { AutoMessageGenericComponent } from './components/auto-message-generic.component';
import { MessagesModule } from 'primeng/messages';
import { MessageModule } from 'primeng/message';
import { MessageService } from 'primeng/api';
import {ToastModule} from 'primeng/toast';
import { AutoMessageModelGroupGenericComponent } from './auto-message-model-group-generic/auto-message-model-group-generic.component';
import {AutoMessageGenericToServiceComponent} from './auto-message-generic-to-service/auto-message-generic-to-service.component';

@NgModule({
  imports: [
    CommonModule,
    MessagesModule,
    MessageModule,
    ToastModule
  ],
  declarations: [AutoMessageGenericComponent, AutoMessageModelGroupGenericComponent, AutoMessageGenericToServiceComponent],
  providers: [MessageService, MensagensAutoMessageService],
  exports: [AutoMessageGenericComponent, AutoMessageModelGroupGenericComponent, AutoMessageGenericToServiceComponent]
})
export class AutoMessageGenericModule { }
