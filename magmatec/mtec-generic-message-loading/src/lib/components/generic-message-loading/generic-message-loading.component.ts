import {HttpClient} from '@angular/common/http';
import { MessageService } from 'primeng/api';
import { MessageLoadingService } from '../../services/message-loading.service';
import { UtilsComponentsPrime } from '../../commons/classes/uteis/UtilsComponentsPrime';
import { OnInit, Component } from '@angular/core';

/* tslint:disable */
@Component({
  selector: "app-generic-message-loading",
  templateUrl: "./generic-message-loading.component.html",
  styleUrls: ["./generic-message-loading.component.css"]
})
export class GenericMessageLoadingComponent implements OnInit {
  public key: string = "messageLoading";
  public numeroDeRequisicoesSemRespostas: Number = 0;
  constructor(
    private http: HttpClient,
    private messageService: MessageService,
    private messageLoadingService: MessageLoadingService
  ) {

  }
  ngOnInit() {

    this.messageLoadingService.getEventEmitter().subscribe({next: (valor: boolean) => {
      if(valor) {
        if (!this.messageLoadingService.jaTemAlguemAcessado) {
          this.adicionarMensagemDeCarregamento();
        } else {
          setTimeout(this.adicionarMensagemDeCarregamento.bind(this), Math.random() * 500);
        }
      } else {
        this.messageService.clear(this.key);
      }
    }});
  }

  adicionarMensagemDeCarregamento() {
    this.messageLoadingService.jaTemAlguemAcessado = true;
    if (!UtilsComponentsPrime.seMensagemJaEstaSendoExibida(this.key, 'info', 'Carregando...')) {
      // this.messageService.clear(this.key);
      this.messageService.add({
        key: this.key,
        life: 100000,
        severity: "info",
        summary: "Carregando...",
        detail: ""
      });
      this.messageLoadingService.jaTemAlguemAcessado = false;
    }
  }
}
