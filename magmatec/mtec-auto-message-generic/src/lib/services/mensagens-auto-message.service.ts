import { Message } from 'primeng/api';
import { Injectable } from '@angular/core';
import {MessageService} from 'primeng/api';
import { UtilsArray } from '../commons/classes/uteis/UtilsArray';

/* tslint:disable */
@Injectable({
  providedIn: 'root'
})
export class MensagensAutoMessageService {
private durationMessage: number = 3000;
private fecharMensagensAutomaticamente: boolean = true;
  public mensagensEnviadasTemp: Array<Message> = new Array<Message>();

  constructor(private messageService: MessageService) { }

  adicionarMensagemDeErro(mensagemDeErro: string, summary: string = '', key: string = null): void {
    const mensagem: Message = {key: key, severity: 'error', summary: summary, detail: mensagemDeErro, sticky: true, life: this.durationMessage }
    this.adicionarMensagem(mensagem);
  }

  adicionarMensagemDeSucesso(mensagemDeSucesso: string, summary: string = '', key: string = null): void {
    const mensagem: Message = {key: key, severity: 'success', summary: summary, detail: mensagemDeSucesso, sticky: !this.fecharMensagensAutomaticamente, life: this.durationMessage};
    this.adicionarMensagem(mensagem);
  }

  adicionarMensagemDeAlerta(mensagemDeAlerta: string, summary: string = '', key: string = null, sticky: boolean = !this.fecharMensagensAutomaticamente): void {
    const mensagem: Message = {key: key, severity: 'warn', summary: summary, detail: mensagemDeAlerta, sticky: sticky, life: this.durationMessage};
    this.adicionarMensagem(mensagem);
  }

  adicionarMensagem(mensagem: Message) {
    const posicaoNaLista: number = this.obterPosicaoDoMessageNaLista(mensagem);
    if(posicaoNaLista === -1) {
      this.mensagensEnviadasTemp.push(mensagem);
      this.messageService.add(mensagem);
      setTimeout(() => {
        UtilsArray.removerIndiceDeUmArray(this.mensagensEnviadasTemp, this.obterPosicaoDoMessageNaLista(mensagem))
      }, this.durationMessage);
    }
  }

  obterPosicaoDoMessageNaLista(mensagem: Message) {
    return UtilsArray.obterIndiceDoObjetoNaListaPorFuncaoDeComparacao(this.mensagensEnviadasTemp, (objetoIterate: Message) => {
      return objetoIterate.key === mensagem.key && objetoIterate.detail === mensagem.detail && objetoIterate.severity === mensagem.severity && objetoIterate.summary === mensagem.summary && objetoIterate.life === mensagem.life;
    })
  }

  adicionarMensagemDeErroNaUtilizacaoDeRecurso(erro: Erro, mensagem, key: string = null) {
    let mensagemFinal: string = '';
    mensagemFinal += mensagem ? 'Mensagem aplicação:' + mensagem + '  ' : '';
    mensagemFinal += erro.statusText ? 'Mensagem servidor: ' + erro.status + ' - ' + erro.statusText + ' - ' + erro.url + ' ' : '';
    this.adicionarMensagemDeErro(mensagemFinal, 'Erro', key);
  }

}

export interface Erro {
  ok: boolean;
  statusText: string;
  status: number;
  url: string;
}
