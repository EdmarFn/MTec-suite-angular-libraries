import { Component, OnInit, Input } from '@angular/core';
import { NgForm, NgModel } from '@angular/forms';
import { MensagensAutoMessageService } from '../services/mensagens-auto-message.service';
import { Mensagem } from '../utils/Mensagem';
import { UtilsArray } from '../commons/classes/uteis/UtilsArray';

@Component({
  selector: 'app-auto-message-model-group-generic',
  templateUrl: './auto-message-model-group-generic.component.html',
  styleUrls: ['./auto-message-model-group-generic.component.scss']
})
export class AutoMessageModelGroupGenericComponent implements OnInit {
  @Input()
  formularioToIspectValidationMessages: NgForm;
  @Input()
  hideMessagesOfValidationForm: Boolean;
  @Input()
  customMessage: string = "Há um erro no Model Group: $nameModelGroup";
  @Input()
  showMessagesOfFieldsThatNotDirty: Boolean;
  constructor(private mensagensService: MensagensAutoMessageService) {
  }

  ngOnInit() {

  }

  getMensagensDeErro(): Array<Mensagem> {
    if (!this.formularioToIspectValidationMessages) {
      return [];
    }
    const mensagensDeErroDeValidacaoDoFormulario: Array<string> = this.hideMessagesOfValidationForm ? [] : this.obterNomeDosModelGroupQuePossuemErros(this.formularioToIspectValidationMessages);
    const mensagensRetorno = new Array<Mensagem>();
    mensagensDeErroDeValidacaoDoFormulario.forEach(nomeModelGroup => {
      mensagensRetorno.push({ severity: 'error', summary: '', detail: this.customMessage.replace('$nameModelGroup', nomeModelGroup) });
    });
    return mensagensRetorno;
  }

  seElementoIsNgModelGroup(elemento) {
    return elemento.constructor.name === "NgModelGroup";
  }

  private obterNomeDosModelGroupQuePossuemErros(formulario: NgForm): Array<string> {
    if (!formulario) {
      return [];
    }
    const arrayRetorno = new Array<string>();
    this.getDirectivesFromFormulario(formulario).forEach(ngModelInForm => {
      if (!ngModelInForm.dirty && !this.showMessagesOfFieldsThatNotDirty) {
        return;
      }
      if (ngModelInForm.errors) {
        arrayRetorno.push((<any>ngModelInForm)._parent.name);
      }
    });
    return UtilsArray.obterArraySemItensRepetidos(arrayRetorno);
  }

  getDirectivesFromFormulario(formulario: NgForm): Array<NgModel> {
    return formulario ? (<any>formulario)._directives : [];
  }
}

