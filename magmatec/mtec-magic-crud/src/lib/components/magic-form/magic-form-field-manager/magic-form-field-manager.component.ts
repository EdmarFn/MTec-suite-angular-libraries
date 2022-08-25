import { HttpClient } from '@angular/common/http';
import { Component, Inject, Input, OnInit } from '@angular/core';
import { ControlContainer, FormGroup, FormGroupDirective, NgModelGroup } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { BrainServiceType, getNameProvideBrainService } from '../../../misc/interfaces/core/brain.service.type';
import { ItemDropDown } from '../../../misc/interfaces/utils/ItemDropDown';
import { RegistryOfFieldsWithDefaultValue } from '../../../misc/interfaces/utils/RegistryOfFieldsWithDefaultValue';
import { RepositorioOpcoes } from '../../../misc/interfaces/utils/RepositorioOpcoes';
import { ConfigDefaultValue } from '../../../misc/metadata-generator/annotations/default-value';
import { ConfigDropDown } from '../../../misc/metadata-generator/annotations/dropdown';
import { ConfigShowIf } from '../../../misc/metadata-generator/annotations/show-if';
import { Decorator } from '../../../misc/metadata-generator/decorator';
import { Field } from '../../../misc/metadata-generator/field';
import { MetadataClass } from '../../../misc/metadata-generator/metadata-class';
import { MetadataUtils } from '../../../misc/metadata-generator/metadata-utils';
import { RepositoryMetadata } from '../../../misc/metadata-generator/repository-metadata';
import { UtilsArray } from '../../../misc/utils/UtilsArray';
import { UtilsComponentsPrime } from '../../../misc/utils/UtilsComponentsPrime';
import { UtilsObjeto } from '../../../misc/utils/UtilsObjeto';

@Component({
  // tslint:disable-next-line:component-selector
  selector: '[mtec-magic-form-field-manager]',
  templateUrl: './magic-form-field-manager.component.html',
  styleUrls: ['./magic-form-field-manager.component.css'],
  viewProviders: [{provide: ControlContainer, useExisting: FormGroupDirective }]
})
export class MagicFormFieldManagerComponent implements OnInit {

  @Input()
  public field: Field;

  // tslint:disable-next-line:member-ordering
  @Input()
  private repositoryMetadata: RepositoryMetadata;

  // tslint:disable-next-line:member-ordering
  @Input()
  private metadataClass: MetadataClass;

  @Input()
  public edicaoForm: FormGroup;

  @Input()
  public adicionarRepositorioByFieldParaSelecao: (field: Field) => Promise<any>;

  @Input()
  repositoriosOpcoes: RepositorioOpcoes[] = new Array<RepositorioOpcoes>();
  private valoresDosCamposComDefaultValue = new Array<RegistryOfFieldsWithDefaultValue>();
  private flagRepositoriosJaCarregados = false;


  constructor(@Inject(getNameProvideBrainService()) public brainService: BrainServiceType,
              private httpClient: HttpClient) { }

  ngOnInit(): void {
    const accordionContent = document.getElementsByClassName('p-accordion-content');
    for (const accordion of accordionContent as any) {
        accordion.style.display = 'flex';
    }
  }

  obterMetadataClass(): MetadataClass {
    return this.metadataClass;
  }

  obterRepositoryMetadata(): RepositoryMetadata {
    return this.repositoryMetadata;
  }

  onChangePropertyNecessairilyToOther(repositoryMetadata: RepositoryMetadata, metadataClass: MetadataClass, event?: any) {
    const promises = [];
    this.obterFieldsDependentes(repositoryMetadata, metadataClass).forEach((field: Field) => {
      const metadataUtils = MetadataUtils.get(repositoryMetadata);
      if (metadataUtils.ifFieldHasDecorator(field, repositoryMetadata.Decorators.DropDown)) {
        this.adicionarRepositorioByFieldParaSelecao(field);
      }
    });

    const promisesDefinicaoValorCampos = this.definirValorDosCamposComDefaultValue(this.obterObjetoPreenchidoPeloFormulario());
    forkJoin(promisesDefinicaoValorCampos).toPromise().then(response => {
      if (response && response.length && UtilsArray.toArrayWithoutNull(response).length > 0) {
        this.onChangePropertyNecessairilyToOther(repositoryMetadata, metadataClass);
      }
    }, error => {
      // tslint:disable-next-line:no-debugger
      debugger;
      throw error;
    });
  }

  definirValorDosCamposComDefaultValue(objetoInForm): Promise<any>[] {
    const promises: Promise<any>[] = [];
    this.getFields().forEach((field: Field) => {
      const flagIfFieldWithDefaultValue = this.ifFieldWithDefaultValue(field);
      const flagIfFieldWithDefaultValueJaTeveOValorRecuperado = this.seFieldComDefaultValueJaTeveOValorRecuperado(field);
      if (flagIfFieldWithDefaultValue && !flagIfFieldWithDefaultValueJaTeveOValorRecuperado) {
        const arrayOfFieldsQueAsAnotacoesDesteDependem = MetadataUtils
          .get(this.repositoryMetadata)
          .getArrayOfFieldsQueAsAnotacoesDesteDependem(field);

        if ((arrayOfFieldsQueAsAnotacoesDesteDependem.length === 0
            || !this.seFieldDependeDeOutroAindaNulo(field))) {
              const declaracaoDecoratorDefaultValue = this.repositoryMetadata.Decorators.DefaultValue;
              const configDefaultValue: ConfigDefaultValue = MetadataUtils.get(this.repositoryMetadata)
              .getArgumentOfAnnotation(field,
                                      declaracaoDecoratorDefaultValue,
                                      declaracaoDecoratorDefaultValue.parameters.config) as ConfigDefaultValue;
              if (!configDefaultValue) {
                throw new Error(`O parâmetro ${declaracaoDecoratorDefaultValue.parameters.config.name}
                                deve ser definido. Field: ${field.name};
                                Annotation: ${declaracaoDecoratorDefaultValue.name};
                                Casse: ${this.metadataClass.name}`);
              }

              // tslint:disable-next-line:max-line-length
              const promise = (this.brainService.interpretarTextoComElExpression(configDefaultValue.uriToGet, objetoInForm, true) as Promise<any>).then((uriToGet: string) => {
                return this.httpClient.get(uriToGet).toPromise().then((retorno: Array<any>) => {
                  const novoValor = configDefaultValue.nameOfPropertyValue ? retorno[configDefaultValue.nameOfPropertyValue] : retorno;
                  this.valoresDosCamposComDefaultValue.push({field, value: novoValor});
                  this.atualizarValorDeCampoNoFormulario(field, novoValor);
                  return {field, novoValor};
                }, (error => {
                  console.error(error);
                  return null;
                }));
              });
              promises.push(promise);
        }
      }
    });
    return promises;
  }

  getFields(): Field[] {
    return this.obterFieldsDaMetadataClass(this.repositoryMetadata, this.metadataClass);
  }

  seFieldComDefaultValueJaTeveOValorRecuperado(field: Field) {
    const indiceDoObjeto = UtilsArray.obterIndiceDoObjetoNaListaPorFuncaoDeComparacao(this.valoresDosCamposComDefaultValue,
       ((registro: RegistryOfFieldsWithDefaultValue) => {
      return registro.field.name === field.name;
    }));

    return indiceDoObjeto !== -1;
  }

  private ifFieldHasArrayWithComplexTypes(field: Field) {
    const genericType = MetadataUtils.get(this.repositoryMetadata).getGenericTypeOfArrayField(field);
    return genericType !== 'string' && genericType !== 'number';
  }

  atualizarValorDeCampoNoFormulario(field: Field, novoValor: any) {
    const objeto = {};
    const metadataUtils = MetadataUtils.get(this.repositoryMetadata);
    if (field && novoValor && metadataUtils.ifFieldIsArray(field) && this.ifFieldHasArrayWithComplexTypes(field)) {
      this.setNullInIdOfEachItemInArray(field, novoValor as Array<any>);
    }
    objeto[field.name] = novoValor;
    this.edicaoForm.patchValue(objeto);
    // this.edicaoForm.controls[field.name].patchValue(novoValor, {onlySelf: true});
    // this.edicaoForm.controls[field.name].markAsTouched();
  }

  private setNullInIdOfEachItemInArray(field: Field, novoValor: Array<any>) {
    const metadataUtils = MetadataUtils.get(this.repositoryMetadata);
    const genericType = metadataUtils.getGenericTypeOfArrayField(field);
    const metadataClass: MetadataClass = metadataUtils.getMetadataClassWithSameName(genericType);
    const fieldId = metadataUtils.getFieldWithDecorator(metadataClass, this.repositoryMetadata.Decorators.Id);
    novoValor.forEach(nv => nv[fieldId.name] = null);
  }

  obterFieldsDaMetadataClass(repositoryMetadata: RepositoryMetadata, metadataClass: MetadataClass): Field[] {
    return MetadataUtils.get(repositoryMetadata).getFieldsAsArray(metadataClass);
  }


  obterFieldsDependentes(repositoryMetadata: RepositoryMetadata, metadataClass: MetadataClass) {
    const allFields = this.obterFieldsDaMetadataClass(repositoryMetadata, metadataClass);
    const retorno = new Array<Field>();
    allFields.forEach((field: Field) => {
      if (MetadataUtils.get(repositoryMetadata).ifFieldTemAnotacaoReferenciandoValorDeOutroField(field)) {
        retorno.push(field);
      }
    });
    return retorno;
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

  ifFieldIsDate(field: Field) {
    return MetadataUtils.get(this.repositoryMetadata).ifFieldIsDate(field);
  }

  ifFieldIsBigText(field: Field): boolean {
    return MetadataUtils.get(this.repositoryMetadata).ifFieldHasDecorator(field, this.repositoryMetadata.Decorators.BigText);
  }

  ifFieldWithDefaultValue(field: Field): boolean {
    return MetadataUtils.get(this.repositoryMetadata).ifFieldHasDecorator(field, this.repositoryMetadata.Decorators.DefaultValue);
  }

  getMetadataClassOfGenericTypeInField(field: Field) {
    const nameType = this.toGenericTypeOfArrayField(field);
    if (!nameType || nameType.length < 1) {
      throw new Error('Houve um erro ao obter o nome do tipo genérico do field informado');
    }
    let metadataClassEncontrada = null;
    UtilsArray.forEachPropertiesOfObject(this.repositoryMetadata.Classes, (metadataClass: MetadataClass) => {
      if (metadataClass.name === nameType) {
        metadataClassEncontrada = metadataClass;
        return;
      }
    });
    if (!metadataClassEncontrada) {
      throw new Error('Não há uma metadataClass para o tipo: '
      + nameType + '. --- '
      + 'Class: ' + this.metadataClass.name + '; '
      + 'Field: ' + field.name + '; '
      + 'Type of Field: ' + field.type + '.');
    }
    return metadataClassEncontrada;
  }

  toGenericTypeOfArrayField(field: Field) {
    return MetadataUtils.get(this.repositoryMetadata).getGenericTypeOfArrayField(field);
  }

  ifGenericTypeOfArrayFieldIsNumberOrString(field: Field) {
    const genericType = MetadataUtils.get(this.repositoryMetadata).getGenericTypeOfArrayField(field);
    return genericType === 'string' || genericType === 'number';
  }

  obterMetadataDoTipoDoCampo(field: Field): MetadataClass {
    return MetadataUtils.get(this.repositoryMetadata).getClassInMetadataThatRepresentsTypeOfField(field);
  }

  obterOpcoesDisponiveisSelecao(chave: MetadataClass | string): Array<ItemDropDown> {
    const repositoriosEncontrados = this.repositoriosOpcoes.filter((repositorio: RepositorioOpcoes) => {
      return repositorio.chave === chave;
    });
    if (!this.flagRepositoriosJaCarregados
    && (repositoriosEncontrados.length === 0
    || repositoriosEncontrados.length > 1)) {
      return [];
    } else if (repositoriosEncontrados.length === 0) {
      return null;
      // throw new Error('Houve falha na busca por um repositório!');
    } else if (repositoriosEncontrados.length > 1) {
      throw new Error('Mais de um repositório foi encontrado na busca por repositórios!');
    }

    return repositoriosEncontrados[0].itemsDisponiveisEscolha;
  }

  ifFieldHasAnnotationDropDown(field: Field, repositoryMetadata: RepositoryMetadata): boolean {
    return MetadataUtils.get(repositoryMetadata).ifFieldHasDecorator(field, this.repositoryMetadata.Decorators.DropDown);
  }

  ifFieldHasAnnotation(field: Field, decorator: Decorator, repositoryMetadata: RepositoryMetadata): boolean {
    const decoratorOccur = MetadataUtils.get(repositoryMetadata).getDecoratorOccurOfField(field, decorator);
    return decoratorOccur !== null;
  }

  ifSimpleField(field: Field, repositoryMetadata: RepositoryMetadata): boolean {
    if (!repositoryMetadata) {
      throw new Error('Repository Metadata está nulo. Classe: ' + this.metadataClass.name + '; Field: ' + field.name);
    }

    return !this.seCampoIsDeTipoMapeadoNoMetadata(field)
    && !this.ifFieldIsArray(field)
    && !this.ifFieldIsBigText(field)
    && !this.ifFieldHasAnnotationDropDown(field, repositoryMetadata)
    && !this.ifFieldHasAnnotation(field, repositoryMetadata.Decorators.Money, repositoryMetadata)
    && !this.ifFieldHasAnnotation(field, repositoryMetadata.Decorators.OnlyInt, repositoryMetadata)
    && !this.ifFieldHasAnnotation(field, repositoryMetadata.Decorators.TelMask, repositoryMetadata)
    && !this.ifFieldHasAnnotation(field, repositoryMetadata.Decorators.CnpjMask, repositoryMetadata)
    && !this.ifFieldHasAnnotation(field, repositoryMetadata.Decorators.CpfMask, repositoryMetadata)
    && !this.ifFieldHasAnnotation(field, repositoryMetadata.Decorators.CepMask, repositoryMetadata)
    && !this.ifFieldIsBoolean(field)
    && !this.ifFieldIsDate(field);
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

  // seFieldPossuiAnnotationShowIfECriterioEhFalso(field: Field): Promise<boolean> {
  //   return new Promise<boolean>((resolve, reject) => {

  //       const metadataUtils = MetadataUtils.get(this.repositoryMetadata);
  //       if (metadataUtils.ifFieldHasDecorator(field, this.repositoryMetadata.Decorators.ShowIf)) {
  //         const declaracaoDecoratorShowIf = this.repositoryMetadata.Decorators.ShowIf;
  //         const configShowIf: ConfigShowIf = metadataUtils
  //         .getArgumentOfAnnotation(field,
  //                                 declaracaoDecoratorShowIf,
  //                                 declaracaoDecoratorShowIf.parameters.config) as ConfigShowIf;
  //         this.brainService.interpretarTextoComElExpression(configShowIf.criterio).then(retorno => {
  //           resolve(Boolean(retorno));
  //         });
  //       } else {
  //         resolve(false);
  //       }
  //   });

  // }

  seFieldPossuiAnnotationShowIfECriterioEhFalso(field: Field): boolean {
        const metadataUtils = MetadataUtils.get(this.repositoryMetadata);
        if (metadataUtils.ifFieldHasDecorator(field, this.repositoryMetadata.Decorators.ShowIf)) {
          const declaracaoDecoratorShowIf = this.repositoryMetadata.Decorators.ShowIf;
          const configShowIf: ConfigShowIf = metadataUtils
          .getArgumentOfAnnotation(field,
                                  declaracaoDecoratorShowIf,
                                  declaracaoDecoratorShowIf.parameters.config) as ConfigShowIf;
          // tslint:disable-next-line:max-line-length
          const retornoBS = (this.brainService.interpretarTextoComElExpression(configShowIf.criterio, this.obterObjetoPreenchidoPeloFormulario(), false) as any);
          return !retornoBS;
        } else {
          return false;
        }
  }

  private obterObjetoPreenchidoPeloFormulario(): any {
    const edicaoForm = this.edicaoForm ? this.edicaoForm.value : null;
    // console.log('obterObjetoPreenchidoPeloFormulario');
    // console.log(edicaoForm);
    return edicaoForm;
  }

  ifFieldIsBoolean(field: Field): boolean {
    return field.type === 'boolean';
  }

  seValorDoFieldEstaNuloNoForm(field: Field): boolean {
    const valorDoField = this.obterObjetoPreenchidoPeloFormulario()[field.name];
    return valorDoField === undefined || valorDoField === null || (valorDoField && valorDoField === '');
  }

  getLabelOfField(field: Field): string {
    return MetadataUtils.get(this.repositoryMetadata).getLabelOfField(field);
  }

}
