import { NgForm, NgModel } from '@angular/forms';
import { MensagensAutoMessageService } from '../services/mensagens-auto-message.service';
import { Component, OnInit, Input } from '@angular/core';
import { ServiceWithSubjectForCrud } from '../commons/interfaces/core/service-with-subject-for-crud.interface';
import { ServiceWithNomeRecurso } from '../commons/interfaces/core/service-with-nome-recurso';
import { Identificavel } from '../commons/interfaces/utils/Identificavel';
import { ServiceWithSubjectForSaveObjects } from '../commons/interfaces/core/service-with-subject-for-success.interface';
@Component({
  selector: 'app-auto-message-generic-to-service',
  templateUrl: './auto-message-generic-to-service.component.html',
  styleUrls: ['./auto-message-generic-to-service.component.scss']
})
export class AutoMessageGenericToServiceComponent implements OnInit {
  @Input()
  serviceComSubjectsParaCrud: (ServiceWithSubjectForCrud<Identificavel<any>> & ServiceWithNomeRecurso) | ServiceWithSubjectForSaveObjects;

  @Input() disableSuccessMessages: boolean = false;

  constructor(private mensagensService: MensagensAutoMessageService) {
  }

  ngOnInit() {
    if (this.serviceComSubjectsParaCrud) {

      if(!this.disableSuccessMessages) {
        this.serviceComSubjectsParaCrud.getSubjectParaObjetosSalvos().subscribe((objetoSalvo) => {
          this.mensagensService.adicionarMensagemDeSucesso('Informações salvas com sucesso!', '', this.getKeyToast());
        });
      }

      this.serviceComSubjectsParaCrud.getSubjectParaErroAoSalvarObjetos().subscribe(error => {
        this.mensagensService.adicionarMensagemDeErroNaUtilizacaoDeRecurso(<any>  error, 'Ocorreu um erro ao salvar as informações!', this.getKeyToast());
      });

    
      if(this.seObjetoIsServiceWithSubjectForCrud(this.serviceComSubjectsParaCrud)) {
        const serviceComSubjectsParaCrud: ServiceWithSubjectForCrud<Identificavel<any>> & ServiceWithNomeRecurso = <any> this.serviceComSubjectsParaCrud;
      
        serviceComSubjectsParaCrud.getSubjectParaRemocaoDeObjetos().subscribe(objetoRemovido => {
          this.mensagensService.adicionarMensagemDeSucesso('Informações removidas com sucesso!', '', this.getKeyToast());
        });
  
        serviceComSubjectsParaCrud.getSubjectParaErroAoExcluirObjetos().subscribe(error => {
          this.mensagensService.adicionarMensagemDeErroNaUtilizacaoDeRecurso(<any> error, 'Ocorreu um erro ao remover as informações!', this.getKeyToast());
        });
  
        
        serviceComSubjectsParaCrud.getSubjectParaErroAoFazerLoadDeObjetos().subscribe(error => {
          this.mensagensService.adicionarMensagemDeErroNaUtilizacaoDeRecurso(<any> error, 'Ocorreu um erro ao carregar as informações!', this.getKeyToast());
        });
  
      }
    }
  }

  getDirectivesFromFormulario(formulario: NgForm): Array<NgModel> {
    return formulario ? (<any>formulario)._directives : [];
  }

  seObjetoIsServiceWithSubjectForCrud(objeto: any) {
    if(objeto.getSubjectParaErroAoExcluirObjetos) {
      return true;
    }

    return false;
  }

  

  seUmGenericServiceFoiInformado() {
    return this.serviceComSubjectsParaCrud ? true : false;
  }

  getKeyToast(): string {
    return this.seObjetoIsServiceWithSubjectForCrud(this.serviceComSubjectsParaCrud) ? (<any> this.serviceComSubjectsParaCrud).obterNomeRecurso() : this.serviceComSubjectsParaCrud.constructor.name;
  }

}


