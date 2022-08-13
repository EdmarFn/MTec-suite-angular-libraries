import { BrainServiceType, getNameProvideBrainService } from '../../misc/interfaces/core/brain.service.type';

import { MagicFormComponent } from './../magic-form/magic-form.component';
import { Component, OnInit, Input, forwardRef, AfterViewInit, Inject, ViewChild } from '@angular/core';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';

import { NG_VALUE_ACCESSOR, ControlValueAccessor } from '@angular/forms';
import { ConfiguracaoColuna, ConfiguracaoColunaBuilder, SimpleTableGenericComponent } from '@magmatec/mtec-simple-table-generic';
import { UtilsArray } from '../../misc/utils/UtilsArray';
import { MetadataUtils } from '../../misc/metadata-generator/metadata-utils';
import { Nomeavel } from '../../misc/interfaces/utils/Nomeavel';
import { UtilsString } from '../../misc/utils/UtilsString';
import { Distinguivel } from '../../misc/interfaces/utils/Distinguivel';
import { ObjetoSpringDataRestIdentificavelENomeavel } from '../../misc/interfaces/utils/ObjetoSpringDataRestIdentificavel';
import { Field } from '../../misc/metadata-generator/field';
import { RepositoryMetadata } from '../../misc/metadata-generator/repository-metadata';
import { MetadataClass } from '../../misc/metadata-generator/metadata-class';
import { SpringBootService } from '../../misc/interfaces/core/spring.boot.service';
import { UtilsPirata } from '../../misc/utils/UtilsPirata';
import { FieldGroup } from '../../misc/classes/FieldGroup';


interface TypeCache {objeto: ObjetoSpringDataRestIdentificavelENomeavel<any>; promiseGetPropertyViaHateoas: Promise<string>; }
interface ParametroEntradaCacheadorPropertyViaHateoas {
  objeto: ObjetoSpringDataRestIdentificavelENomeavel<any>;
  field: Field;
}

// tslint:disable:component-selector
@Component({
  selector: 'mtec-magic-crud',
  templateUrl: './magic-crud.component.html',
  styleUrls: ['./magic-crud.component.scss'],
  providers: [ConfirmationService, DialogService, {
    provide: NG_VALUE_ACCESSOR,
    multi: true,
    useExisting: forwardRef(() => MagicCrudComponent),
  }],
  entryComponents: [MagicFormComponent],
})
export class MagicCrudComponent implements OnInit, AfterViewInit, ControlValueAccessor {
  @ViewChild('tabelaListagem') tabelaListagem: SimpleTableGenericComponent;

  ngAfterViewInit(): void {
    this.saveFunction = this.loadSaveFunction();
    this.deleteFunction = this.loadDeleteFunction();
  }


  // get accessor
  get value(): any {
    if (this.valorFormControl && this.valorFormControl.length !== this.count) {
      this.count = this.valorFormControl.length;
      this.onChangeCallback(this.valorFormControl);
    }
    return this.valorFormControl;
  }

  // set accessor including call the onchange callback
  set value(v: any) {
    if (v !== this.valorFormControl) {
      this.valorFormControl = v;
      this.onChangeCallback(v);
    }
  }

  constructor(@Inject(getNameProvideBrainService()) public brainService: BrainServiceType,
              private confirmationService: ConfirmationService,
              private dialogService: DialogService) { }


  // form control
  // tslint:disable-next-line:member-ordering
  public valorFormControl: Array<any>;
  // tslint:disable-next-line:member-ordering
  count = 0;
  // tslint:disable-next-line:member-ordering
  public onTouchedCallback: () => void;
  // tslint:disable-next-line:member-ordering
  public onChangeCallback: (_: any) => void;







  // tslint:disable-next-line:member-ordering
  public configuracoesColunas: Array<ConfiguracaoColuna> = new Array<ConfiguracaoColuna>();


  // tslint:disable-next-line:member-ordering
  @Input()
  private repositoryMetadata: RepositoryMetadata;

  // tslint:disable-next-line:member-ordering
  @Input()
  private metadataClass: MetadataClass;

  // tslint:disable-next-line:member-ordering
  @Input()
  private fieldGroups: FieldGroup[] = new Array<FieldGroup>();

  // tslint:disable-next-line:member-ordering
  @Input()
  private fieldsToExcludeToShowInList: Field[];

  // tslint:disable-next-line:member-ordering
  @Input()
  private fieldsToShowInList: Field[];

  // tslint:disable-next-line:member-ordering
  @Input()
  saveFunction: (item: ObjetoSpringDataRestIdentificavelENomeavel<any>) => Promise<any>;

  // // tslint:disable-next-line:member-ordering
  // @Input()
  // beforeSave: (item: ObjetoSpringDataRestIdentificavelENomeavel<any>) => void;

  // tslint:disable-next-line:member-ordering
  @Input()
  deleteFunction: (item: ObjetoSpringDataRestIdentificavelENomeavel<any>) => Promise<any>;


  // tslint:disable-next-line:member-ordering
  private fieldsToShow: Field[];

  // tslint:disable-next-line:member-ordering
  public service: SpringBootService<ObjetoSpringDataRestIdentificavelENomeavel<any>>;

  writeValue(obj: any): void {
    this.valorFormControl = obj;
  }
  registerOnChange(fn: any): void {
    this.onChangeCallback = fn;
  }
  registerOnTouched(fn: any): void {
    this.onTouchedCallback = fn;
  }
  setDisabledState?(isDisabled: boolean): void {
    throw new Error('Method not implemented.');
  }

  ngOnInit() {
    UtilsPirata.lancarErroSeSistemaPirata();

    if (!this.repositoryMetadata) {
      throw new Error('Favor informar o repositoryMetadata');
    }
    this.carregarFieldsToNotShowByAnnotation();

    this.verificarInputsObrigatorios();

    const service = this.carregarService(this.getMetadataClass());
    this.service = service;
    const fieldsToShow = this.carregarFieldsToShow(this.getMetadataClass());
    this.fieldsToShow = fieldsToShow;
    this.carregarConfiguracoesColunas(this.getMetadataClass(), fieldsToShow, service);
  }

  private carregarFieldsToNotShowByAnnotation() {
    const fieldsToNotShowInListByAnnotation = this.obterFieldsComDecoratorNotShowInList();
    if (!this.fieldsToExcludeToShowInList) {
      this.fieldsToExcludeToShowInList = new Array<Field>();
    }
    this.fieldsToExcludeToShowInList = UtilsArray.pushAll(this.fieldsToExcludeToShowInList, fieldsToNotShowInListByAnnotation);
  }

  private obterFieldsComDecoratorNotShowInList() {
    const fieldsToNotShowInList = new Array<Field>();
    const metadataUtils = MetadataUtils.get(this.getRepositoryMetadata());
    metadataUtils.getFields(this.metadataClass).forEach((field: Field) => {
      if (!this.repositoryMetadata.Decorators.NotShowInList) {
        throw new Error('Decorator "NotShowInList" não foi encontrado');
      }
      const decorator = this.repositoryMetadata.Decorators.NotShowInList;
      if (metadataUtils.ifFieldHasDecorator(field, decorator)) {
        fieldsToNotShowInList.push(field);
      }
    });
    return fieldsToNotShowInList;
  }

  verificarInputsObrigatorios() {
    if (!this.metadataClass) {
      throw new Error('[ERROR - APP] O campo "metadataClass" deve ser informado');
    }

    if (this.fieldsToShowInList
      && this.fieldsToExcludeToShowInList
      && this.fieldsToExcludeToShowInList.length > 0
      && this.fieldsToShowInList.length > 0) {

       throw new Error('[ERROR - APP] O campo "fieldsToShowInList" e o campo '
       + '"fieldsToExcludeToShowInList" não devem ser informados ao mesmo tempo. Metadataclass: '
       + this.getMetadataClass());
    }
  }

  getMetadataClass() {
    return this.metadataClass;
  }

  carregarService(metadataClass: MetadataClass) {
    return this.brainService.obterService(metadataClass);
  }


  // private criarCacheadorToGetPropertyViaHateoas(
  //  service: SpringBootService<ObjetoSpringDataRestIdentificavelENomeavel<any>>):
  //  Cacheador<ParametroEntradaCacheadorPropertyViaHateoas, TypeCache> {

  //   const cacheador =
  //   new Cacheador<ParametroEntradaCacheadorPropertyViaHateoas,
  //           TypeCache>((parametrosEntrada: ParametroEntradaCacheadorPropertyViaHateoas) => {

  //     const promise = service.obterPropriedadeDoObjetoViaHateoas(parametrosEntrada.objeto, parametrosEntrada.field)
  //         .then((objetoViaHateoas: ObjetoSpringDataRestIdentificavelENomeavel<any>) => {
  //             parametrosEntrada.objeto[parametrosEntrada.field.name] = objetoViaHateoas;
  //             return objetoViaHateoas.getNome();
  //           }, error => {
  //             if (error.status !== 404) {
  //               throw error;
  //             }
  //             return null;
  //           });

  //     return {objeto: parametrosEntrada.objeto, promiseGetPropertyViaHateoas: promise};

  //   }, (cache: TypeCache, parametrosEntrada: ParametroEntradaCacheadorPropertyViaHateoas) => {
  //     return cache.objeto.getId() === parametrosEntrada.objeto.getId();
  //   });

  //   return cacheador;
  // }

  carregarFieldsToShow(metadataClass: MetadataClass): Field[] {
    const fieldsToShow = MetadataUtils.get(this.repositoryMetadata).getFieldsAsArray(metadataClass);
    if (this.fieldsToExcludeToShowInList) {
      this.fieldsToExcludeToShowInList.forEach(field => {
        UtilsArray.removerIndiceDeUmArray(fieldsToShow,
          UtilsArray.obterIndiceDoObjetoNaListaPorFuncaoDeComparacao(fieldsToShow, (fieldFn: Field) => fieldFn.name === field.name));
      });
    } else if (this.fieldsToShowInList) {
      const fieldsToShowClone = UtilsArray.clone(fieldsToShow);
      fieldsToShowClone.forEach(field => {
          if (UtilsArray.obterIndiceDoObjetoNaListaPorFuncaoDeComparacao(
            this.fieldsToShowInList, (fieldFn: Field) => fieldFn.name === field.name) === -1) {
            UtilsArray.removerObjetoDoArray(fieldsToShow, field);
          }
      });

    }

    return fieldsToShow;
  }


  carregarConfiguracoesColunas(metadataClass: MetadataClass,
                               fieldsToShow: Field[],
                               service: SpringBootService<ObjetoSpringDataRestIdentificavelENomeavel<any>>) {
    UtilsArray.clear(this.configuracoesColunas);
    const saveFunction = this.saveFunction;
    fieldsToShow.forEach((field => {
      if (MetadataUtils.get(this.repositoryMetadata).seCampoIsDeTipoMapeadoNoMetadata(field)) {
        // const cacheador = this.criarCacheadorToGetPropertyViaHateoas(service);

        this.configuracoesColunas.push(new ConfiguracaoColuna(field.name,
          field.name,
          false, null, (objeto: ObjetoSpringDataRestIdentificavelENomeavel<any>) => {
            if (objeto[field.name] && (objeto[field.name] as Nomeavel).getNome && (objeto[field.name] as Nomeavel).getNome()) {
              return (objeto[field.name] as Nomeavel).getNome();
            } else if (objeto && objeto._links && objeto._links[field.name]) {

            return service.obterPropriedadeDoObjetoViaHateoas(objeto, field)
          .then((objetoViaHateoas: ObjetoSpringDataRestIdentificavelENomeavel<any>) => {
              objeto[field.name] = objetoViaHateoas;
              return objetoViaHateoas.getNome();
            }
            , error => {
              if (error.status !== 404) {
                throw error;
              }
              return '';
            }
            );

          } else {
            return '';
          }
        }));
      } else {
        /*Se tipoDoInputDePesquisa for nulo, a pesquisa ficará desabilitada
        */
        let tipoDoInputDePesquisa = null;
        const decorator = this.repositoryMetadata.Decorators.EnableSearchInList;
        if (!decorator) {
          throw new Error('O decorator EnableSearchInList não está mapeado no seu repository metadata');
        }
        const metadataUtils = MetadataUtils.get(this.getRepositoryMetadata());
        if (metadataUtils.ifFieldHasDecorator(field, decorator)) {
          tipoDoInputDePesquisa = field.type;
        }
        this.configuracoesColunas.push(new ConfiguracaoColuna(field.name, this.getLabelOfField(field), true, tipoDoInputDePesquisa));
      }



    }));
    this.configuracoesColunas.push(ConfiguracaoColunaBuilder.new().addBotao('pi pi-pencil', 'p-button-outlined', null, (item: any) => {

      this.abrirFormulario(this.repositoryMetadata, metadataClass, item);

    }, 'Editar')
    .addBotao('pi pi-trash', 'p-button-danger p-button-outlined', null, (item: ObjetoSpringDataRestIdentificavelENomeavel<any>) => {
      this.excluirItem(item);
    }, 'Excluir').build());
  }

  getLabelOfField(field: Field): string {
    return MetadataUtils.get(this.repositoryMetadata).getLabelOfField(field);
  }

  public abrirFormulario(repositoryMetadata: RepositoryMetadata, metadataClass: MetadataClass, item: any) {
    this.dialogService.open(MagicFormComponent, {
      data: {repositoryMetadata,
            metadataClass,
            objectForm: item,
            fieldGroups: this.fieldGroups,
            saveFunction: this.saveFunction,
            afterSave: (object) => this.afterSave(object) },
      header: 'Formulário ' + UtilsString.toTitleCaseWithSpace(this.metadataClass.name),
      width: '70%',
      height: '100%'
    });
  }

  getRepositoryMetadata(): RepositoryMetadata {
    return this.repositoryMetadata;
  }

  loadDeleteFunction() {
    if (this.deleteFunction) {
      return this.deleteFunction;
    } else if (this.valorFormControl) {
      return (item: ObjetoSpringDataRestIdentificavelENomeavel<any> | Distinguivel) => {
        return new Promise<any>((resolve, reject) => {
        UtilsArray.excluirDoArray(this.value, item);
        resolve(item);
        });
      };
    } else {
      return ((objeto: ObjetoSpringDataRestIdentificavelENomeavel<any>) => {
        return this.service.excluirLogicamente(objeto.getId());
      });
    }

  }



  loadSaveFunction() {
    if (this.saveFunction) {
      return this.saveFunction;
    } else if (this.valorFormControl) {
      return (item: ObjetoSpringDataRestIdentificavelENomeavel<any>) => {
        return new Promise<any>((resolve, reject) => {

        // começo aqui
        // if (this.beforeSave) {
        //   this.beforeSave(item);
        // }

        // termino aqui
        this.salvarNaLista(this.valorFormControl, item);
        resolve(item);
        });
      };
    }

    return null;
  }

  private salvarNaLista(lista: Array<any>, item: ObjetoSpringDataRestIdentificavelENomeavel<any>) {
    const indiceDoObjetoNaLista = UtilsArray
    .obterIndiceDoObjetoNaListaPorFuncaoDeComparacao(this.valorFormControl,
       (itemInner: ObjetoSpringDataRestIdentificavelENomeavel<any>) => {
      return itemInner.getId && item && item.getId && item.getId() && itemInner.getId() && itemInner.getId() === item.getId();
    });
    if (indiceDoObjetoNaLista === -1) {
      lista.push(item);
    } else {
      lista[indiceDoObjetoNaLista] = item;
    }
  }

  refreshTable() {
    this.carregarConfiguracoesColunas(this.getMetadataClass(), this.fieldsToShow, this.service);
    if (this.seAlgumFieldPossuiAnotacaoEnableSearchInList()) {
      this.tabelaListagem.search();
    }
  }

  seAlgumFieldPossuiAnotacaoEnableSearchInList(): boolean {
    const metadataUtils = MetadataUtils.get(this.repositoryMetadata);
    const fields = metadataUtils.getFieldsAsArray(this.metadataClass);
    let retorno = false;
    fields.forEach(field => {
      if (metadataUtils.ifFieldHasDecorator(field, this.repositoryMetadata.Decorators.EnableSearchInList)) {
        retorno = true;
      }
    });
    return retorno;
  }

  afterSave(objeto: ObjetoSpringDataRestIdentificavelENomeavel<any>) {
    this.refreshTable();
  }

  excluirItem<T extends ObjetoSpringDataRestIdentificavelENomeavel<any>>(objeto: T) {
    this.confirmationService.confirm({
        message: 'Deseja realmente excluir este item?',
        accept: () => {
            this.deleteFunction(objeto);
        }
    });
}

onObjetoSelecionado(item: ObjetoSpringDataRestIdentificavelENomeavel<any>) {

}

voltar() {
  window.history.back();
}

}
