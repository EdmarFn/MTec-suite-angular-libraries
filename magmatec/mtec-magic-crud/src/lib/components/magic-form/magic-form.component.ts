import { FieldGroupListBuilder } from './../../misc/classes/FieldGroupListBuilder';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit, Input, Inject } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { forkJoin } from 'rxjs';
import { MetadataClass } from '../../misc/metadata-generator/metadata-class';
import { Field } from '../../misc/metadata-generator/field';
import { RepositoryMetadata } from '../../misc/metadata-generator/repository-metadata';
import { MetadataUtils } from '../../misc/metadata-generator/metadata-utils';
import { UtilsArray } from '../../misc/utils/UtilsArray';
import { SpringBootService } from '../../misc/interfaces/core/spring.boot.service';
import { getNameProvideBrainService, BrainServiceType } from '../../misc/interfaces/core/brain.service.type';
import { UtilsObjeto } from '../../misc/utils/UtilsObjeto';
import { ConfigDropDown } from '../../misc/metadata-generator/annotations/dropdown';
import { IdentificavelENomeavel } from '../../misc/interfaces/utils/IdentificavelENomeavel';
import { UtilsComponentsPrime } from '../../misc/utils/UtilsComponentsPrime';
import { RepositorioOpcoes } from '../../misc/interfaces/utils/RepositorioOpcoes';
import { FieldGroup } from '../../misc/classes/FieldGroup';
// tslint:disable:max-line-length
// tslint:disable:component-selector
@Component({
  selector: 'mtec-magic-form',
  templateUrl: './magic-form.component.html',
  styleUrls: ['./magic-form.component.scss']
})
export class MagicFormComponent implements OnInit {

  @Input()
  private repositoryMetadata: RepositoryMetadata;

  private fieldGroups: FieldGroup[] = new Array<FieldGroup>();

  edicaoForm: FormGroup;
  servicePrincipal: SpringBootService<any>;
  metadataClass: MetadataClass;
  saveFunction: (item: any) => Promise<any>;
  afterSaveFunction: (item: any) => void;
  // repositoriosOpcoesByField: RepositorioOpcoesByField[] = new Array<RepositorioOpcoesByField>();
  private flagRepositoriosJaCarregados = false;
  private promisesThatLoadRepositories: Promise<any>[] = new Array<Promise<any>>();
  repositoriosOpcoes: RepositorioOpcoes[] = new Array<RepositorioOpcoes>();

  objectForm: any;

  constructor(private formBuilder: FormBuilder,
              public config: DynamicDialogConfig,
              public ref: DynamicDialogRef,
              @Inject(getNameProvideBrainService()) public brainService: BrainServiceType,
              private httpClient: HttpClient) {}
  getFieldGroups(): FieldGroup[] {
    return this.fieldGroups;
  }

  getFieldsOfFieldGroup(fieldGroup: FieldGroup): Field[] {
    return fieldGroup.fields;
  }

  ngOnInit() {
    if (this.config.data) {
      this.objectForm = this.config.data.objectForm;
      this.saveFunction = this.config.data.saveFunction;
      this.metadataClass = this.config.data.metadataClass;
      this.repositoryMetadata = this.config.data.repositoryMetadata;
      if (!this.objectForm) {
        this.objectForm = this.metadataClass.newInstance();
      }
      this.afterSaveFunction = this.config.data.afterSave;
      this.fieldGroups = this.config.data.fieldGroups;
    }
    if (!this.repositoryMetadata) {
      throw new Error('O repositoryMetadata deve ser informado.');
    }
    this.fieldGroups = FieldGroupListBuilder.get(this.metadataClass, this.repositoryMetadata, this.fieldGroups).build();
    this.servicePrincipal = this.brainService.obterService(this.obterMetadataClass());
    this.edicaoForm = this.construirForm(this.repositoryMetadata, this.obterMetadataClass(), this.objectForm);
    // this.edicaoForm.valueChanges.subscribe(formData => {
    //   console.log(formData);
    // });
  }

  obterMetadataClass(): MetadataClass {
    return this.metadataClass;
  }

  obterRepositoryMetadata(): RepositoryMetadata {
    return this.repositoryMetadata;
  }

  atualizarCampoNoForm(field: Field, valorCampo: any) {
    const objeto = {};
    objeto[field.name] = valorCampo;
    this.edicaoForm.patchValue(objeto);
  }

  private construirForm(repositoryMetadata: RepositoryMetadata, metadataClass: MetadataClass, objectForm: any): FormGroup {
    const fields: Field[] = this.obterFieldsDaMetadataClass(repositoryMetadata, metadataClass);
    const objetoToParameterGroup = {};
    let textoParametroGroupToEval = '{';
    fields.forEach((field: Field, index) => {
      const metadataUtils = MetadataUtils.get(this.repositoryMetadata);
      if (this.seCampoIsDeTipoMapeadoNoMetadata(field) && !this.ifFieldIsId(field)) {
        this.promisesThatLoadRepositories.push(
          this.adicionarRepositorioDeOpcoesParaSelecao(field,
            metadataUtils.getClassInMetadataThatRepresentsTypeOfField(field)));
      }
      if (this.ifFieldHasAnnotationDropDown(field, this.repositoryMetadata)) {
        this.adicionarRepositorioByFieldParaSelecao(field).then(r => {
          this.atualizarCampoNoForm(field, objectForm[field.name]);
        });
        // if (objectForm[field.name]) {
          // const objetoVindoDoBack = objectForm[field.name];
          // const declarationOfDecoratorDropDown = this.repositoryMetadata.Decorators.DropDown;
          // const configDropDown: ConfigDropDown = metadataUtils
          // .getArgumentOfAnnotation(field,
          //                       declarationOfDecoratorDropDown,
          //                       declarationOfDecoratorDropDown.parameters.config) as ConfigDropDown;
          // const newLocal = UtilsComponentsPrime.toItemDropDownWithNameProperties(objetoVindoDoBack, configDropDown.nameOfPropertyValue, configDropDown.nameOfPropertyLabel);
          // objectForm[field.name] = newLocal;
        // }
      }

      if (this.ifFieldIsArray(field) && this.ifFieldHasArrayWithComplexTypes(field)) {
        if (!objectForm[field.name]) {
          objectForm[field.name] = new Array<any>();
        } else {
          this.servicePrincipal.obterPropriedadeDoObjetoViaHateoas(objectForm, field).then(resp => {
            const objeto = {};
            objeto[field.name] = resp;
            this.edicaoForm.patchValue(objeto);
            objetoToParameterGroup[field.name] =
            [objectForm ? objectForm[field.name] : '',
             this.ifFieldIsId(field) ? null : this.ifFieldIsArray(field) ? [] : Validators.required];
          });
        }
      }

      let opcoesField = null;
      if (this.ifFieldIsId(field)) {
        opcoesField = null;
      } else if (this.ifFieldIsArray(field) || metadataUtils.ifFieldHasDecorator(field, this.repositoryMetadata.Decorators.NotRequired)) {
        opcoesField = [];
       } else {
         opcoesField = Validators.required;
       }

      objetoToParameterGroup[field.name] =
      [objectForm ? objectForm[field.name] : '',
      opcoesField];
    });

    if (this.promisesThatLoadRepositories.length !== 0) {
      forkJoin(this.promisesThatLoadRepositories).toPromise().then(res => {
        this.flagRepositoriosJaCarregados = true;
      });
    } else {
      this.flagRepositoriosJaCarregados = true;
    }
    textoParametroGroupToEval += '}';

    return this.formBuilder.group(objetoToParameterGroup);
  }

  adicionarRepositorioByFieldParaSelecao(field: Field): Promise<any> {
    const promises = [];
    const repositorioMetadata = this.repositoryMetadata;

    const arrayOfFieldsQueAsAnotacoesDesteDependem = MetadataUtils
    .get(this.repositoryMetadata)
    .getArrayOfFieldsQueAsAnotacoesDesteDependem(field);

    if (this.ifFieldHasAnnotationDropDown(field, repositorioMetadata)
    && (arrayOfFieldsQueAsAnotacoesDesteDependem.length === 0
      || !this.seFieldDependeDeOutroAindaNulo(field))) {
      const declarationOfDecoratorDropDown = this.repositoryMetadata.Decorators.DropDown;
      const configDropDown: ConfigDropDown = MetadataUtils.get(repositorioMetadata)
      .getArgumentOfAnnotation(field,
                              declarationOfDecoratorDropDown,
                              declarationOfDecoratorDropDown.parameters.config) as ConfigDropDown;
      if (!configDropDown) {
        throw new Error(`O parâmetro ${declarationOfDecoratorDropDown.parameters.config.name}
                        deve ser definido. Field: ${field.name};
                        Annotation: ${declarationOfDecoratorDropDown.name};
                        Casse: ${this.metadataClass.name}`);
      }
      const objetoInForm = this.obterObjetoPreenchidoPeloFormulario();
      return this.brainService
      .interpretarTextoComElExpression(configDropDown.uriToGetList, objetoInForm, true).then((uriToGetList: string) => {
        return this.httpClient.get(uriToGetList).toPromise().then((listaResponse: Array<any>) => {
          const listaRetorno = configDropDown.propertyOfReturnWithList
          ? UtilsObjeto.obterValorDeUmaPropriedadeNoObjeto(listaResponse, configDropDown.propertyOfReturnWithList)
          : listaResponse;
          const listItemDropDown = UtilsComponentsPrime
          .toListItemDropDown(listaRetorno, (itemLista) => {
            const namePropertyToValue = configDropDown.nameOfPropertyValue;
            if (namePropertyToValue) {
              return itemLista[namePropertyToValue];
            } else {
              return itemLista;
            }
          }, (itemLista) => {
            const namePropertyToLabel = configDropDown.nameOfPropertyLabel;
            if (namePropertyToLabel) {
              return itemLista[namePropertyToLabel];
            } else {
              return itemLista && itemLista.toString ? itemLista.toString() : itemLista;
            }
          });
          this.removerRepositorioParaMesmaChave(field.name);
          this.repositoriosOpcoes.push({chave: field.name, itemsDisponiveisEscolha: listItemDropDown});
          return listaRetorno;
        });
      });
    }
  }

  private removerRepositorioParaMesmaChave(chave: any) {
    const indiceDeRepositorioIgualNaLista = UtilsArray
      .obterIndiceDoObjetoNaListaPorFuncaoDeComparacao(this.repositoriosOpcoes, (item: RepositorioOpcoes) => {
        return item.chave === chave;
      });
    if (indiceDeRepositorioIgualNaLista !== -1) {
      this.repositoriosOpcoes.splice(indiceDeRepositorioIgualNaLista, 1);
    }
  }

  private adicionarRepositorioDeOpcoesParaSelecao(field: Field, metadataClass: MetadataClass): Promise<any> {
    const metadataUtils = MetadataUtils.get(this.repositoryMetadata);
    const classInMetadataThatRepresentsTypeOfField = metadataUtils.getClassInMetadataThatRepresentsTypeOfField(field);
    if (!classInMetadataThatRepresentsTypeOfField) {
      throw new Error('Não existe uma classe que representa o tipo do campo ' + field.name + ' de tipo ' + field.type);
    }
    const serviceOfTypeField = this.brainService.obterService(classInMetadataThatRepresentsTypeOfField);
    if (!serviceOfTypeField) {
      throw new Error('Não foi possível obter um service correspondente ao tipo do field ' + field.name + ' de tipo ' + field.type);
    }
    return serviceOfTypeField
      .listarTodosAtivos()
      .then((items: Array<IdentificavelENomeavel<any>>) => {
        const listItemDropDown = UtilsComponentsPrime
          .toListItemDropDown(items, (item) => item, (item: IdentificavelENomeavel<any>) => item.getNome());

        this.removerRepositorioParaMesmaChave(metadataClass);
        this.repositoriosOpcoes.push({ chave: metadataClass, itemsDisponiveisEscolha: listItemDropDown });
      });
  }


  salvar(formGroup: FormGroup) {
    if (this.objectForm) {
      UtilsObjeto.copiarPropriedadesDoObjetos(this.objectForm, formGroup.value);
    } else {
      this.objectForm = formGroup.value;
    }
    if (!this.saveFunction) {
      const service = this.brainService.obterService(this.obterMetadataClass());
      if (!service) {
        throw new Error('Service para formulário não foi encontrado. Metadaclass utilizado: ' + this.obterMetadataClass.name);
      }
      this.saveFunction = service.salvar.bind(service);
    }

    this.saveFunction(this.objectForm).then(res => {
      this.fecharModal();
      this.afterSaveFunction(this.objectForm);
    });
  }

  fecharModal() {
    if (this.ref) {
      this.ref.close(this.objectForm);
    }
  }


  ifFieldHasAnnotationDropDown(field: Field, repositoryMetadata: RepositoryMetadata): boolean {
    return MetadataUtils.get(repositoryMetadata).ifFieldHasDecorator(field, this.repositoryMetadata.Decorators.DropDown);
  }

  private obterObjetoPreenchidoPeloFormulario(): any {
    const edicaoForm = this.edicaoForm ? this.edicaoForm.value : null;
    // console.log('obterObjetoPreenchidoPeloFormulario');
    // console.log(edicaoForm);
    return edicaoForm;
  }

  seFieldDependeDeOutroAindaNulo(field: Field): boolean {
    const metadataUtils = MetadataUtils.get(this.repositoryMetadata);
    let retorno = false;
    const arrayOfFieldsQueAsAnotacoesDesteDependem = metadataUtils.getArrayOfFieldsQueAsAnotacoesDesteDependem(field);
    const objetoFormulario = this.obterObjetoPreenchidoPeloFormulario();
    if (arrayOfFieldsQueAsAnotacoesDesteDependem && objetoFormulario) {
      arrayOfFieldsQueAsAnotacoesDesteDependem.forEach((nomePropriedade: string) => {
        const valorPropriedade = UtilsObjeto
        .obterValorDeUmaPropriedadeNoObjeto(
          objetoFormulario,
          nomePropriedade);
        if (valorPropriedade === null || valorPropriedade === undefined) {
          retorno = true;
        }
      });
    }
    return objetoFormulario ? retorno : true;
  }

  seCampoIsDeTipoMapeadoNoMetadata(field: Field): boolean {
    return MetadataUtils.get(this.repositoryMetadata).seCampoIsDeTipoMapeadoNoMetadata(field);
  }

  ifFieldIsId(field: Field) {
    return MetadataUtils.get(this.repositoryMetadata).ifFieldHasDecorator(field, this.repositoryMetadata.Decorators.Id)
    || MetadataUtils.get(this.repositoryMetadata).ifFieldHasDecorator(field, this.repositoryMetadata.Decorators.CompositeId);
  }

  ifFieldIsArray(field: Field) {
    return MetadataUtils.get(this.repositoryMetadata).ifFieldIsArray(field);
  }

  ifFieldIsBigText(field: Field): boolean {
    return MetadataUtils.get(this.repositoryMetadata).ifFieldHasDecorator(field, this.repositoryMetadata.Decorators.BigText);
  }

  ifFieldWithDefaultValue(field: Field): boolean {
    return MetadataUtils.get(this.repositoryMetadata).ifFieldHasDecorator(field, this.repositoryMetadata.Decorators.DefaultValue);
  }

  obterFieldsDaMetadataClass(repositoryMetadata: RepositoryMetadata, metadataClass: MetadataClass): Field[] {
    return MetadataUtils.get(repositoryMetadata).getFieldsAsArray(metadataClass);
  }

  private ifFieldHasArrayWithComplexTypes(field: Field) {
    const genericType = MetadataUtils.get(this.repositoryMetadata).getGenericTypeOfArrayField(field);
    return genericType !== 'string' && genericType !== 'number';
  }
}
