import { forkJoin } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { ObjetoSpringDataRest } from '../utils/ObjetoSpringDataRest';
import { ObjetoSpringDataRestIdentificavelENomeavel } from '../utils/ObjetoSpringDataRestIdentificavel';
import { RepositoryMetadata } from '../../metadata-generator/repository-metadata';
import { BrainServiceType } from './brain.service.type';
import { GrupoDeParametrosParaListagemLazy, Parametro, ErroDescription, GenericService } from '@magmatec/mtec-simple-table-generic';
import { PaginaDeObjetos, InformacoesPaginacao } from '../../utils/PaginaDeObjetos';
import { UtilsJson } from '../../utils/UtilsJson';
import { MetadataUtils } from '../../metadata-generator/metadata-utils';
import { MetadataClass } from '../../metadata-generator/metadata-class';
import { Field } from '../../metadata-generator/field';
import { Decorator } from '../../metadata-generator/decorator';
import { PropertyWithTypeClassChangeable } from '../PropertyWithTypeClassChangeable';
import { Identificavel } from '../utils/Identificavel';
import { UtilsArray } from '../../utils/UtilsArray';
import { UtilsSpringDataRest } from '../../utils/UtilsSpringDataRest';
import { UtilsString } from '../../utils/UtilsString';

/* tslint:disable */
interface RespostaSpringBootPaginacao<T extends ObjetoSpringDataRest> {
  _embedded: {
      objetos: T[]
  };
  page: {
      size: number,
      totalElements: number,
      totalPages: number,
      number: number
  };
}



interface RespostaSpringBoot<T> {
  _embedded: {
      objetos: T[]
  };
}





export abstract class SpringBootService<T extends ObjetoSpringDataRestIdentificavelENomeavel<any>> extends GenericService<T> {

  constructor(
    protected promiseEnderecoApiRest: Promise<string>,
    protected http: HttpClient,
    protected repositoryMetadata: RepositoryMetadata,
  ) {

    super(promiseEnderecoApiRest, http);
  }

  protected abstract getBrainService(): BrainServiceType;

  obterPaginaDeObjetos(
    parametrosParaBusca: GrupoDeParametrosParaListagemLazy
  ): Promise<any> {


    const page: number = (+parametrosParaBusca.offSet / +parametrosParaBusca.limit);
    let parametrosParaBuscaSpringBoot = 'size=' + parametrosParaBusca.limit + '&page=' + page.toFixed(0);
    const parametrosOrdenacao = parametrosParaBusca.parametrosDeOrdenacao;
    parametrosOrdenacao.forEach(element => {
        parametrosParaBuscaSpringBoot = parametrosParaBuscaSpringBoot + '&sort=' + element;
    });

    return this.obterEnderecoParaBuscaPorPaginaDeObjetos().then((enderecoParaBuscaPorPaginaDeObjetos: string) => {

    if(parametrosParaBusca.parametrosDeBusca && parametrosParaBusca.parametrosDeBusca.length > 0) {
      enderecoParaBuscaPorPaginaDeObjetos += '/search/findMagicCrud';
      parametrosParaBuscaSpringBoot += '&' + this.convertObjectToUrlParams({parametrosDeBusca: parametrosParaBusca.parametrosDeBusca})
    }

      const url = enderecoParaBuscaPorPaginaDeObjetos +
        '?' + parametrosParaBuscaSpringBoot;
      const getHttp = this.http.get<RespostaSpringBootPaginacao<T>>(
        url
      );

      return getHttp.toPromise().then(
        res => {
          const entidadeJson: RespostaSpringBootPaginacao<T> = res;
          const criarNovoT = this.criarNovoT;
          criarNovoT.bind(this);

          const paginaDeObjetos: PaginaDeObjetos<T> = new PaginaDeObjetos<T>();
          paginaDeObjetos.objetos = entidadeJson._embedded.objetos;
          paginaDeObjetos.informacoesDePaginacao = new InformacoesPaginacao();
          paginaDeObjetos.informacoesDePaginacao.total = entidadeJson.page.totalElements;
          paginaDeObjetos.informacoesDePaginacao.offset = entidadeJson.page.number;
          paginaDeObjetos.informacoesDePaginacao.limit = entidadeJson.page.size;
          const objetoRetorno = UtilsJson.criarListaDeObjetosPaginadosFromJSONDoMesmoTipo(
            paginaDeObjetos,
          criarNovoT
        );
          return objetoRetorno;
        },
        error => {
          const erroDescription: ErroDescription = {url, objetoEnviado: null, erro: error};
          this.getSubjectParaErroAoFazerLoadDeObjetos().next(erroDescription);
          throw error;
        }
      );
    });
  }

  tratarCompositeIdAntesDeSalvarObjetos(objetoInSaving, objetoPaiAntesDeSalvar, objetoPaiAposSalvar,
                                        metadataOfObjectSaving?: MetadataClass) {
    const metadataUtils = MetadataUtils.get(this.repositoryMetadata);
    const metadataClassInner = metadataOfObjectSaving ? metadataOfObjectSaving
    : metadataUtils.getMetadataClassOfObjectInstance(objetoInSaving);
    const fieldCompositeId: Field = metadataUtils
    .getFieldWithDecorator(metadataClassInner, this.repositoryMetadata.Decorators.CompositeId);
    if (fieldCompositeId) {
        const objectCompositeId = objetoInSaving[fieldCompositeId.name];
        if (!objectCompositeId) {
          throw new Error('Campo com objeto do composite Id está nulo. Classe: ' + metadataClassInner.name);
        }
        const metadaClassDoCompositeId = metadataUtils.toMetadataClass(fieldCompositeId);
        const idPieceDecorator: Decorator = this.repositoryMetadata.Decorators.IdPiece;
        const fieldsWithDecorator: Field[] = metadataUtils
        .getFieldsWithDecorator(metadaClassDoCompositeId, idPieceDecorator);
        fieldsWithDecorator.forEach((fieldWithDecorator: Field) => {
          const nomeFieldOndeBuscarOId = metadataUtils
          .getArgumentOfAnnotation(fieldWithDecorator, idPieceDecorator, idPieceDecorator.parameters.namePropertyInOwner) as string;
          let objetoQuePossuiOID = objetoInSaving[nomeFieldOndeBuscarOId];
          let instanciaDoObjeto = objetoQuePossuiOID;
          if (!objetoQuePossuiOID) {
            objetoQuePossuiOID = objetoPaiAposSalvar;
            instanciaDoObjeto = objetoPaiAntesDeSalvar;
          }

          const metadaClassDobjetoQuePossuiOId = metadataUtils.getMetadataClassOfObjectInstance(instanciaDoObjeto);
          const fieldQuePossuiOId = metadataUtils
          .getFieldWithDecorator(metadaClassDobjetoQuePossuiOId, this.repositoryMetadata.Decorators.Id);
          objectCompositeId[fieldWithDecorator.name] = objetoQuePossuiOID[fieldQuePossuiOId.name];
        });
      }
  }

  salvarPropertyesWithTypeClassChangeable(objetoPrincipal: T,
                                          properties: PropertyWithTypeClassChangeable[],
                                          resultado: T): Promise<Array<any>> {
    const promises = new Array<Promise<any>>();


    properties.forEach((property: PropertyWithTypeClassChangeable) => {
      const metadataUtils = MetadataUtils.get(this.repositoryMetadata);
      const metadataClass = metadataUtils.getClass(this.criarNovoT().constructor.name);
      const field = metadataUtils.getField(metadataClass, property.name);



      const novoValorComoIdentificavel = (property.novoValor as Identificavel<any>);
      let novoValorComoArray = (property.novoValor as Array<any>);
      if (novoValorComoIdentificavel.getId) {

      } else if (novoValorComoArray.forEach) {
        const genericClassOfArrayField = metadataUtils.getGenericTypeOfArrayField(field);
        if (!this.getBrainService() || !genericClassOfArrayField) {
          throw new Error('Objetos necessários para injetar service do field '
          + field.name
          + ' da classe '
          + this.criarNovoT().constructor.name
          + ' não pode ser obtido');
        }

        const serviceOfTypeOfArray: SpringBootService<any>
        = this.getBrainService().obterService(metadataUtils.getClass(genericClassOfArrayField));
        if (!serviceOfTypeOfArray) {
          throw new Error('Service com o tipo do field em questão não foi encontrado');
        }
        const metadataClassOfField = metadataUtils.toMetadataClassOfArrayField(field);
        novoValorComoArray = MetadataUtils.toArrayOfTypedObjects(novoValorComoArray, metadataClassOfField, true);

        const promisesOfEachSaveOfArray = new Array<Promise<ObjetoSpringDataRest>>();
        novoValorComoArray.forEach(newItemInArray => {

          this.tratarCompositeIdAntesDeSalvarObjetos(newItemInArray, objetoPrincipal, resultado, metadataClassOfField);
          let promiseOfSave = null;
          if (metadataUtils.seHasCompositeId(metadataClassOfField, this.repositoryMetadata)) {
            promiseOfSave = serviceOfTypeOfArray.incluir(newItemInArray).then(resultadoIncluir => resultadoIncluir, error => error);
          } else {
            promiseOfSave = serviceOfTypeOfArray.salvar(newItemInArray);
          }

          promisesOfEachSaveOfArray.push(promiseOfSave.then((resp: ObjetoSpringDataRest) => {
            if (!resp._links) {
              throw new Error('Objeto retornado após executar salvar não é do tipo ObjetoSpringDataRest');
            }
            if (resp.constructor.name === 'Object') {
              resp.constructor = newItemInArray.constructor;
            }
            return resp;
          }));
        });

        const promiseForkJoinFinal =
        forkJoin(promisesOfEachSaveOfArray).toPromise().then((objetosSpringDataRest: Array<ObjetoSpringDataRest>) => {
          const promisesInnerForkJoin = new Array<Promise<any>>();
          objetosSpringDataRest.forEach((objetoSpringDataRest: ObjetoSpringDataRest) => {
            if (metadataUtils.seObjetoHasCompositeId(objetoSpringDataRest, this.repositoryMetadata)) {
            } else {
              // tslint:disable-next-line:max-line-length
              const nomeAtributoMappedBy = metadataUtils.getArgumentOfAnnotation(field, this.repositoryMetadata.Decorators.MappedBy, this.repositoryMetadata.Decorators.MappedBy.parameters.nameProperty);
              if (!nomeAtributoMappedBy) {
                throw new Error('Valor do mappedby não foi encontrado para o field: '
                + field.name + ' na classe: ' + objetoPrincipal.constructor.name);
              }
              const enderecoHateoas = objetoSpringDataRest._links.self.href + '/' + nomeAtributoMappedBy;
              const conteudo = resultado._links.self.href;
              promisesInnerForkJoin.push(
                this.salvarRelacaoHateoas(enderecoHateoas, conteudo));
              // promisesInnerForkJoin.push(
              //   this.salvarRelacaoHateoas(resultado._links[property.name].href, objetoSpringDataRest._links.self.href));
            }
          });
          return forkJoin(promisesInnerForkJoin).toPromise();
        });
        promises.push(promiseForkJoinFinal);

      } else if (typeof property.novoValor === 'string') {
        const links = objetoPrincipal._links ? objetoPrincipal._links : resultado._links;
        const enderecoHateoas = property.enderecoHateoas ? property.enderecoHateoas : links[property.name].href;
        // if (links[property.name].href !== property.novoValor) {
        promises.push(this.salvarRelacaoHateoas(enderecoHateoas, property.novoValor));
        // }
      }


    });

    return forkJoin(promises).toPromise();
  }

  private salvarRelacaoHateoas(enderecoHateoas: any, novoValor: string) {
    return this.http
      .put(enderecoHateoas, novoValor, { headers: { 'Content-Type': 'text/uri-list' } }).toPromise();
  }

  obterPropriedadeDoObjetoViaHateoas(objeto: T, field: Field):
  Promise<ObjetoSpringDataRestIdentificavelENomeavel<any> | Array<ObjetoSpringDataRestIdentificavelENomeavel<any>>> {
    if (!objeto || !objeto._links || !objeto._links[field.name] || !objeto._links[field.name].href) {
        throw new Error('Parâmetros necessários para funcionalidade estão nulos. Classe: ' +
         (objeto && objeto.constructor ? objeto.constructor.name : 'null'));
    }

    return this.http.get<ObjetoSpringDataRest | RespostaSpringBoot<any>>(objeto._links[field.name].href)
    .toPromise()
    .then((objetoResp: ObjetoSpringDataRest | RespostaSpringBoot<any>) => {
      const metadataUtils = MetadataUtils.get(this.repositoryMetadata);
      if (metadataUtils.ifFieldIsArray(field)) {
        const objetoRespAsRespostaSpringBoot = objetoResp as RespostaSpringBoot<any>;
        const entidadesRetorno: Array<ObjetoSpringDataRestIdentificavelENomeavel<any>> = [];
        objetoRespAsRespostaSpringBoot._embedded.objetos.forEach(objetoInner => {
          const entidadeRetorno = (metadataUtils.getClass(metadataUtils.getGenericTypeOfArrayField(field)) as MetadataClass).newInstance();
          UtilsJson.fillFromJSON(entidadeRetorno, objetoInner);
          entidadesRetorno.push(entidadeRetorno);
        });
        return entidadesRetorno;
      } else {
        const entidade = metadataUtils.getClassInMetadataThatRepresentsTypeOfField(field).newInstance();
        UtilsJson.fillFromJSON(entidade, objetoResp);
        return entidade as ObjetoSpringDataRestIdentificavelENomeavel<any>;
      }
    });
  }

  incluir(objeto: T, flagMostrarMensagemSucesso: boolean = true): Promise<T> {
    /**
     * Linha abaixo pega as propriedades em que o tipo delas são
     * classes.
     */
    const propertyesWithTypeClassChangeable: PropertyWithTypeClassChangeable[] =
      UtilsSpringDataRest.getPropertiesOfObjectWithTypeClass(this.repositoryMetadata, objeto, this.criarNovoT);


    /**
     * Linha abaixo apaga valor das propriedades encontradas acima
     */

    Object.keys(objeto).forEach(key => {
      if (UtilsArray.obterIndiceDoObjetoNaListaPorFuncaoDeComparacao(propertyesWithTypeClassChangeable,
        (propertyWithTypeClassChangeable: PropertyWithTypeClassChangeable) => propertyWithTypeClassChangeable.name === key) !== -1) {
          objeto[key] = null;
        }
      });

    this.antesDeIncluirEAlterar(objeto);
    return this.obterUrlInclusao().then((url: string) => {
      return this.http
        .post(url, objeto)
        .toPromise()
        .then(
          resultado => {
            return this.afterUpdateObject(flagMostrarMensagemSucesso,
              objeto,
              resultado as T,
              propertyesWithTypeClassChangeable);
          },
          error => {
            const erroDescription: ErroDescription = {url, objetoEnviado: objeto, erro: error};
            this.getSubjectParaErroAoSalvarObjetos().next(erroDescription);
            throw error;
          }
        ) as any;
    });
  }

  alterar(objeto: T, flagMostrarMensagemSucesso: boolean = true): Promise<T> {


    const propertyesWithTypeClassChangeable: PropertyWithTypeClassChangeable[] =
      UtilsSpringDataRest.getPropertiesOfObjectWithTypeClass(this.repositoryMetadata, objeto, this.criarNovoT);

    Object.keys(objeto).forEach(key => {
      if (UtilsArray.obterIndiceDoObjetoNaListaPorFuncaoDeComparacao(propertyesWithTypeClassChangeable,
        (propertyWithTypeClassChangeable: PropertyWithTypeClassChangeable) => propertyWithTypeClassChangeable.name === key) !== -1) {
          objeto[key] = null;
        }
      });

    this.antesDeIncluirEAlterar(objeto);
    return this.obterUrlAlteracao(objeto).then((url: string) => {
      return this.http
        .put(url, objeto)
        .toPromise()
        .then(
          resultado => {
            return this.afterUpdateObject(flagMostrarMensagemSucesso,
                                    objeto,
                                    resultado as T,
                                    propertyesWithTypeClassChangeable);
          },
          error => {
            const erroDescription: ErroDescription = {url, objetoEnviado: objeto, erro: error};
            this.getSubjectParaErroAoSalvarObjetos().next(erroDescription);
            throw error;
          }
        ) as any;
    });
  }

  afterUpdateObject(flagMostrarMensagemSucessoParam: boolean,
                    objetoParam: T,
                    resultadoParam: T,
                    propertyesWithTypeClassChangeableParam: PropertyWithTypeClassChangeable[]): Promise<T> {
    return this.salvarPropertyesWithTypeClassChangeable(objetoParam, propertyesWithTypeClassChangeableParam, resultadoParam)
    .then((resp: Array<any>) => {
      if (flagMostrarMensagemSucessoParam) {
        this.novoObjetoSalvoSubject.next(objetoParam);
      }
      return resultadoParam;
    });
  }

  public listarTodosAtivos() {
    return this.obterPorParametro({nome: 'flagAtivo', valor: true});
  }

  protected obterPorParametro(parametro: Parametro, flagDispararError404: boolean = false): Promise<T | Array<T>> {
    return this.obterPorParametros([parametro], flagDispararError404);
  }

  protected obterPorParametros(parametros: Array<Parametro>, flagDispararError404: boolean = false): Promise<T | Array<T>> {
    return this.obterEnderecoParaBuscaPorParametrosNoSpringBoot(parametros).then((endereco: string) => {



      parametros.forEach((parametro, index) => {
        if (index === 0) {
          endereco += '?' + parametro.nome + '=' + parametro.valor;
        } else {
          endereco += '&' + parametro.nome + '=' + parametro.valor;
        }
      });
      return this.toPromiseGetThatReturnArray(endereco, flagDispararError404);
    });
  }

  protected obterEnderecoParaBuscaPorParametrosNoSpringBoot(parametros: Array<Parametro>): Promise<string> {
    let nomeMetodo = 'findBy';
    parametros.forEach((parametro: Parametro, index) => {
      if (index !== 0) {
        nomeMetodo += 'And';
      }

      nomeMetodo += UtilsString.toTitleCase(parametro.nome);
    });

    return this.promiseEnderecoApiRest.then((enderecoApiRest: string) => {
      return enderecoApiRest + this.obterNomeRecurso() + '/search/' + nomeMetodo;
    });
  }

  protected toPromiseGetThatReturnArray(endereco: string, flagDispararError404: boolean): Promise<T[]> {
    return this.http
      .get<RespostaSpringBoot<T>>(endereco)
      .toPromise()
      .then(res => {
        const retornoBodyJson = res;
        const entidadesRetorno: Array<T> = this.obterInstancias((retornoBodyJson as RespostaSpringBoot<T>)._embedded.objetos);
        this.rodarPosLoad(entidadesRetorno);
        return entidadesRetorno;

      }, error => {
        if (error.status === 404) {
          console.error('[ERRO 404] ' + endereco);
        }
        if (flagDispararError404 || error.status !== 404) {
          const erroDescription: ErroDescription = { url: endereco, objetoEnviado: null, erro: error };
          this.getSubjectParaErroAoFazerLoadDeObjetos().next(erroDescription);
        }
        throw error;
      });
  }

  protected obterUrlAlteracao(objeto: T) {
    return this.promiseEnderecoApiRest.then((enderecoApiRest: string) => {
      return enderecoApiRest + this.obterNomeRecurso() + '/' + objeto.getId();
    });
  }

}
