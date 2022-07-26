import { Component, OnInit, Input } from '@angular/core';
import { NgForm, NgModel } from '@angular/forms';
import { MensagensAutoMessageService } from '../services/mensagens-auto-message.service';
import { Mensagem } from '../utils/Mensagem';
import { ServiceWithNomeRecurso } from '../commons/interfaces/core/service-with-nome-recurso';
import { Identificavel } from '../commons/interfaces/utils/Identificavel';
import { ServiceWithSubjectForCrud } from '../commons/interfaces/core/service-with-subject-for-crud.interface';
import { UtilsArray } from '../commons/classes/uteis/UtilsArray';
// tslint:disable:ban-types
// tslint:disable:max-line-length
@Component({

  selector: 'app-auto-message-generic',
  templateUrl: './auto-message-generic.component.html',
  styleUrls: ['./auto-message-generic.component.css']
})
export class AutoMessageGenericComponent implements OnInit {
  @Input()
  formularioToIspectValidationMessages: NgForm;
  @Input()
  hideMessagesOfValidationForm: Boolean;
  @Input()
  namesModelGroupToFilter: string[] = null;
  @Input()
  typeMatchNameModelGroupToFilter: 'exactlyMatch' | 'startWith' = 'exactlyMatch';
  @Input()
  showMessagesOfFieldsThatNotDirty: Boolean;
  @Input()
  serviceComSubjectsParaCrud: ServiceWithSubjectForCrud<Identificavel<any>> & ServiceWithNomeRecurso;
  constructor(private mensagensService: MensagensAutoMessageService) {
  }

  ngOnInit() {
    if (this.serviceComSubjectsParaCrud) {
      this.serviceComSubjectsParaCrud.getSubjectParaObjetosSalvos().subscribe((objetoSalvo) => {
        this.mensagensService.adicionarMensagemDeSucesso('Informações salvas com sucesso!', '', this.getKeyToast());
      });

      this.serviceComSubjectsParaCrud.getSubjectParaRemocaoDeObjetos().subscribe(objetoRemovido => {
        this.mensagensService.adicionarMensagemDeSucesso('Informações removidas com sucesso!', '', this.getKeyToast());
      });

      this.serviceComSubjectsParaCrud.getSubjectParaErroAoExcluirObjetos().subscribe(error => {
        this.mensagensService.adicionarMensagemDeErroNaUtilizacaoDeRecurso(error as any, 'Ocorreu um erro ao remover as informações!', this.getKeyToast());
      });

      this.serviceComSubjectsParaCrud.getSubjectParaErroAoSalvarObjetos().subscribe(error => {
        this.mensagensService.adicionarMensagemDeErroNaUtilizacaoDeRecurso(error as any, 'Ocorreu um erro ao salvar as informações!', this.getKeyToast());
      });

      this.serviceComSubjectsParaCrud.getSubjectParaErroAoFazerLoadDeObjetos().subscribe(error => {
        this.mensagensService.adicionarMensagemDeErroNaUtilizacaoDeRecurso(error as any, 'Ocorreu um erro ao carregar as informações!', this.getKeyToast());
      });
    }
  }

  getMensagensDeErro(): Array<Mensagem> {
    if (!this.formularioToIspectValidationMessages) {
      return [];
    }
    const mensagensDeErroDeValidacaoDoFormulario: Array<string> = this.hideMessagesOfValidationForm ? [] : this.obterMensagensDeErroDeValidacaoDeUmFormulario(this.formularioToIspectValidationMessages, this.namesModelGroupToFilter);
    const mensagensRetorno = new Array<Mensagem>();
    mensagensDeErroDeValidacaoDoFormulario.forEach(mensagem => {
      mensagensRetorno.push({ severity: 'error', summary: '', detail: mensagem });
    });
    return mensagensRetorno;
  }

  seElementoIsNgModelGroup(elemento) {
    return elemento.constructor.name === 'NgModelGroup';
  }



  private obterMensagensDeErroDeValidacaoDeUmFormulario(formulario: NgForm, nameModelGroup: string[]): Array<string> {
    if (!formulario) {
      return [];
    }
    const arrayRetorno = new Array<string>();
    const obterArrayDeMensagensDeErroDeUmNgModel = this.obterArrayDeMensagensDeErroDeUmNgModel.bind(this);
    this.getDirectivesFromFormulario(formulario).forEach(ngModelInForm => {
      if ((!nameModelGroup && ngModelInForm.errors)  || (ngModelInForm.errors && this.seNgModelPercenteceAoNgModelGroupComNomeReferencia(ngModelInForm, nameModelGroup) )) {
        obterArrayDeMensagensDeErroDeUmNgModel(ngModelInForm).forEach(m => arrayRetorno.push(m));
      }
    });
    return arrayRetorno;
  }

  seNgModelPercenteceAoNgModelGroupComNomeReferencia(ngModel: NgModel, nomeReferencia: string[]): boolean {
    const elementoParent = (ngModel as any)._parent;
    let retorno = false;
    if (this.typeMatchNameModelGroupToFilter === 'exactlyMatch') {
      retorno = this.seElementoIsNgModelGroup(elementoParent) && nomeReferencia && nomeReferencia.indexOf(elementoParent.name) !== -1;
    } else {
      retorno = this.seElementoIsNgModelGroup(elementoParent) && nomeReferencia && UtilsArray.seAlgumNomeNoArrayDeStringTemOMesmoInicioQueOTextoReferencia(nomeReferencia, elementoParent.name);
    }
    return retorno;
  }



  private obterArrayDeMensagensDeErroDeUmNgModel(ngModel: NgModel): string[] {
    const arrayRetorno: Array<string> = new Array<string>();
    const errors = ngModel.errors;
    Object.keys(errors).forEach(key => {
      if (!ngModel.dirty && !this.showMessagesOfFieldsThatNotDirty) {
        return;
      }

      if (key === 'required') {
        // tslint:disable-next-line:no-unused-expression
        errors[key] && arrayRetorno.push('O campo "' + ngModel.name + '" é de preenchimento obrigatório');
      } else if (key === 'pattern') {
        arrayRetorno.push('O campo "' + ngModel.name + '" contém caracteres inválidos');
      } else if (key === 'cnpj') {
        arrayRetorno.push('O campo "' + ngModel.name + '" está inválido');
      } else if (key === 'atLeastOneRegistered') {
        arrayRetorno.push('Pelo menos um "' + ngModel.name + '" deve ser cadastrado');
      }
    });

    return arrayRetorno;
  }

  getDirectivesFromFormulario(formulario: NgForm): Array<NgModel> {
    return formulario ? (formulario as any)._directives : [];
  }

  seUmGenericServiceFoiInformado() {
    return this.serviceComSubjectsParaCrud ? true : false;
  }

  getKeyToast(): string {
    return '' + this.serviceComSubjectsParaCrud.obterNomeRecurso();
  }

}

