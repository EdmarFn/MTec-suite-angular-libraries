import { Subject } from 'rxjs';
import { Identificavel } from '../../interfaces/utils/Identificavel';
import { PaginaDeObjetos } from '../pojos/PaginaDeObjetos';
import { UtilsJson } from '../uteis/UtilsJson';
import { ServiceComPaginacao } from '../../interfaces/core/service-with-paginacao.interface';
import { ServiceWithSubjectForCrud } from '../../interfaces/core/service-with-subject-for-crud.interface';
import { GrupoDeParametrosParaListagemLazy } from '../pojos/GrupoDeParametrosParaListagemLazy';
import { ServiceWithNomeRecurso } from '../../interfaces/core/service-with-nome-recurso';
import param from '../../../../node_modules/jquery-param/jquery-param';
import { GrupoDeParametrosParaListagemLazyBuilder } from '../pojos/GrupoDeParametrosParaListagemLazyBuilder';
import { HttpClient } from '@angular/common/http';
import { ErroDescription } from './ErroDescription';

export interface Parametro {
  nome: string;
  valor: any;
}

export abstract class GenericService<T extends Identificavel<any>>
  implements
    ServiceComPaginacao,
    ServiceWithSubjectForCrud<T>,
    ServiceWithNomeRecurso {
  protected novoObjetoSalvoSubject = new Subject<T>();
  protected objetoRemovidoSubject = new Subject<T>();
  protected erroRemocaoObjetoSubject = new Subject<ErroDescription>();
  protected erroAoSalvarObjetoSubject = new Subject<ErroDescription>();
  protected erroAoFazerLoadDeObjetosSubject = new Subject<ErroDescription>();

  constructor(
    protected promiseEnderecoApiRest: Promise<string>,
    protected http: HttpClient
  ) {}
  obterTodos() {
    return this.obterEnderecoParaBuscaPorPaginaDeObjetos().then((url: string) => {
      return this.http
        .get<PaginaDeObjetos<T>>(url)
        .toPromise()
        .then(
          res => {
            const entidadeJson: PaginaDeObjetos<T> = res;
            const entidadesRetorno: Array<T> = this.obterInstancias(
              entidadeJson.objetos
            );
            this.rodarPosLoad(entidadesRetorno);
            return entidadesRetorno;
          },
          error => {
            const erroDescription: ErroDescription = {url, objetoEnviado: null, erro: error};
            this.getSubjectParaErroAoFazerLoadDeObjetos().next(erroDescription);
            throw error;
          }
        );
    });
  }

  protected obterPorParametro(parametro: Parametro, flagDispararError404: boolean = false): Promise<T | Array<T>> {
    return this.obterPorParametros([parametro], flagDispararError404);
  }

  protected obterPorParametros(parametros: Array<Parametro>, flagDispararError404: boolean = false): Promise<T | Array<T>> {
    return this.obterEnderecoParaBuscaPorParametros().then((endereco: string) => {
      parametros.forEach((parametro, index) => {
        if (index === 0) {
          endereco += '?' + parametro.nome + '=' + parametro.valor;
        } else {
          endereco += '&' + parametro.nome + '=' + parametro.valor;
        }
      });
      return this.toPromiseGetThatReturnArrayOrT(endereco, flagDispararError404);
    });
  }

  protected toPromiseGetThatReturnArrayOrT(endereco: string, flagDispararError404: boolean): Promise<T | T[]> {
    return this.http
      .get<T | Array<T>>(endereco)
      .toPromise()
      .then(res => {
        const retornoBodyJson = res;
        if (retornoBodyJson && retornoBodyJson.constructor === Array) {
          const entidadesRetorno: Array<T> = this.obterInstancias(retornoBodyJson as Array<T>);
          this.rodarPosLoad(entidadesRetorno);
          return entidadesRetorno;
        } else {
          const entidade: T = this.obterNovaInstanciaComOsDadosDoObjetoReferencia(res as T);
          this.posLoad(entidade);
          return entidade;
        }
      }, error => {
        if (flagDispararError404 || error.status !== 404) {
          const erroDescription: ErroDescription = { url: endereco, objetoEnviado: null, erro: error };
          this.getSubjectParaErroAoFazerLoadDeObjetos().next(erroDescription);
        }
        throw error;
      });
  }

  protected obterEnderecoParaBuscaPorParametros(): Promise<string> {
    return this.promiseEnderecoApiRest.then(enderecoApiRest => enderecoApiRest + this.obterNomeRecurso());
  }

  public abstract listarTodosAtivos();

  posLoad(entidade: T): void {
    this.depoisDeCarregarCadaEntidade(entidade);
  }

  rodarPosLoad(entidades: Array<T>) {
    // tslint:disable-next-line:no-unused-expression
    entidades &&
      entidades.forEach(entidade => {
        this.posLoad(entidade);
      });
  }

  obterInstancias(listaDeObjetosJson: Array<T>): Array<T> {
    const entidadesRetorno: Array<T> = new Array<T>();
    if (!listaDeObjetosJson) {
      return entidadesRetorno;
    }
    listaDeObjetosJson.forEach(objeto => {
      entidadesRetorno.push(
        this.obterNovaInstanciaComOsDadosDoObjetoReferencia(objeto)
      );
    });

    return entidadesRetorno;
  }

  obterPaginaDeObjetos(
    parametrosParaBusca: GrupoDeParametrosParaListagemLazy
  ): Promise<any> {

    return this.obterEnderecoParaBuscaPorPaginaDeObjetos().then((endereco: string) => {
      const url = endereco +
      '?' +
      this.convertObjectToUrlParams(parametrosParaBusca);




      const getHttp = this.http.get<PaginaDeObjetos<T>>(
        url
      );

      return getHttp.toPromise().then(
        res => {
          const entidadeJson: PaginaDeObjetos<T> = res;
          const criarNovoT = this.criarNovoT;
          criarNovoT.bind(this);
          return UtilsJson.criarListaDeObjetosPaginadosFromJSONDoMesmoTipo(
            entidadeJson,
            criarNovoT
          );
        },
        error => {
          const erroDescription: ErroDescription = {url, objetoEnviado: null, erro: error};
          this.getSubjectParaErroAoFazerLoadDeObjetos().next(erroDescription);
          throw error;
        }
      );
    });
  }

  protected obterEnderecoParaBuscaPorPaginaDeObjetos(): Promise<string> {
    return this.promiseEnderecoApiRest.then((enderecoApiRest: string) => {
      return enderecoApiRest + this.obterNomeRecurso();
    });
  }

  // tslint:disable-next-line:ban-types
  convertObjectToUrlParams(objeto: any): String {
    return decodeURIComponent(param(objeto))
      .split('[]')
      .join('');
  }

  excluir(id) {
    return this.promiseEnderecoApiRest.then((enderecoApiRest: string) => {
      const url = enderecoApiRest + this.obterNomeRecurso() + '/' + id;
      // console.log(url);
      return this.http
      .delete(url)
      .toPromise()
      .then(
        resultado => {
          this.objetoRemovidoSubject.next(id);
          return resultado;
        },
        error => {
          const erroDescription: ErroDescription = {url, objetoEnviado: null, erro: error};
          this.getSubjectParaErroAoExcluirObjetos().next(erroDescription);
          throw error;
        }
        );
    });
  }

  excluirLogicamente(id) {
    return this.promiseEnderecoApiRest.then((enderecoApiRest: string) => {

      const url = enderecoApiRest + this.obterNomeRecurso() + '/' + id;
      return this.http
        .delete(url)
        .toPromise()
        .then(
          resultado => {
            this.objetoRemovidoSubject.next(id);
            return resultado;
          },
          error => {
            const erroDescription: ErroDescription = {url, objetoEnviado: null, erro: error};
            this.getSubjectParaErroAoExcluirObjetos().next(erroDescription);
            throw error;
          }
        );
    });
  }

  obter(id) {

    return this.promiseEnderecoApiRest.then((enderecoApiRest: string) => {
      const url = enderecoApiRest + this.obterNomeRecurso() + '/' + id;
      return this.http
        .get<T>(url)
        .toPromise()
        .then(
          res => {
            console.log('Rest requisitado:' + this.promiseEnderecoApiRest + this.obterNomeRecurso() + '/' + id);
            const entidade: T = this.obterNovaInstanciaComOsDadosDoObjetoReferencia(
              res
            );
            this.depoisDeCarregarCadaEntidade(entidade);
            return entidade;
          },
          error => {
            const erroDescription: ErroDescription = {url, objetoEnviado: null, erro: error};
            this.getSubjectParaErroAoFazerLoadDeObjetos().next(erroDescription);
            throw error;
          }
        );
    });
  }

  incluir(objeto: T, flagMostrarMensagemSucesso: boolean = true): Promise<T> {
    this.antesDeIncluirEAlterar(objeto);

    return this.obterUrlInclusao().then((url: string) => {
     return this.http
      .post<T>(url, objeto)
      .toPromise()
      .then(
        resultado => {
          if (flagMostrarMensagemSucesso) {
            this.novoObjetoSalvoSubject.next(objeto);
          }
          return resultado;
        },
        error => {
          const erroDescription: ErroDescription = {url, objetoEnviado: objeto, erro: error};
          this.getSubjectParaErroAoSalvarObjetos().next(erroDescription);
          throw error;
        }
      );
    });
  }

  protected obterUrlInclusao(): Promise<string> {
    return this.promiseEnderecoApiRest.then((enderecoApiRest: string) => {
      return enderecoApiRest + this.obterNomeRecurso() + '/';
    });
  }

  salvar(objeto: T, flagMostrarMensagemSucesso: boolean = true): Promise<Response> | any {
    if (objeto.getId && objeto.getId()) {
      return this.alterar(objeto, flagMostrarMensagemSucesso).then(resultado => resultado, error => error);
    } else {
      return this.incluir(objeto, flagMostrarMensagemSucesso).then(resultado => resultado, error => error);
    }
  }

  alterar(objeto: T, flagMostrarMensagemSucesso: boolean = true): Promise<T> {
    this.antesDeIncluirEAlterar(objeto);

    return this.obterUrlAlteracao(objeto).then((url: string) => {
      return this.http
        .put<T>(url, objeto)
        .toPromise()
        .then(
          resultado => {
            if (flagMostrarMensagemSucesso) {
              this.novoObjetoSalvoSubject.next(objeto);
            }
            return resultado;
          },
          error => {
            const erroDescription: ErroDescription = {url, objetoEnviado: objeto, erro: error};
            this.getSubjectParaErroAoSalvarObjetos().next(erroDescription);
            throw error;
          }
        );
    });
  }

  protected obterUrlAlteracao(objeto: T): Promise<string> {
    return this.promiseEnderecoApiRest.then((enderecoApiRest: string) => {
      return enderecoApiRest + this.obterNomeRecurso() + '/';
    });
  }

  getSubjectParaObjetosSalvos(): Subject<T> {
    return this.novoObjetoSalvoSubject;
  }
  getSubjectParaRemocaoDeObjetos(): Subject<T> {
    return this.objetoRemovidoSubject;
  }

  getSubjectParaErroAoSalvarObjetos(): Subject<ErroDescription> {
    return this.erroAoSalvarObjetoSubject;
  }
  getSubjectParaErroAoExcluirObjetos(): Subject<ErroDescription> {
    return this.erroRemocaoObjetoSubject;
  }

  getSubjectParaErroAoFazerLoadDeObjetos(): Subject<ErroDescription> {
    return this.erroAoFazerLoadDeObjetosSubject;
  }

  public listarPorParametro(parametro: Parametro, flagDispararError404: boolean = false): Promise<T | Array<T>> {
    return this.listarPorParametros([parametro], flagDispararError404);
  }

  protected obterEnderecoParaListarPorParametros(): Promise<string> {
    return this.promiseEnderecoApiRest.then((enderecoApiRest: string) => {
      return enderecoApiRest + this.obterNomeRecurso();
    });
  }

  public listarPorParametros(parametros: Array<Parametro>, flagDispararError404: boolean = false): Promise<Array<T>> {
    return this.obterEnderecoParaListarPorParametros().then((endereco: string) => {
      parametros.forEach((parametro, index) => {
        parametro.nome = 'parametrosDeBusca';
        parametro.valor = GrupoDeParametrosParaListagemLazyBuilder.toParametroBusca(parametro.nome, parametro.valor);
      });

      parametros.forEach((parametro, index) => {
        if (index === 0) {
          endereco += '?' + parametro.nome + '=' + parametro.valor;
        } else {
          endereco += '&' + parametro.nome + '=' + parametro.valor;
        }
      });
      return this.toPromiseGetThatReturnArrayOrT(endereco, flagDispararError404) as Promise<Array<T>>;
    });
  }


  protected obterNovaInstanciaComOsDadosDoObjetoReferencia(objetoReferencia: T) {
    const entidade = this.criarNovoT();
    UtilsJson.fillFromJSON(entidade, objetoReferencia);
    return entidade;
  }

  protected antesDeIncluirEAlterar(objeto: T) {}

  // tslint:disable-next-line:ban-types
  public abstract obterNomeRecurso(): String;

  protected depoisDeCarregarCadaEntidade(entidade: T): void {}

  protected abstract criarNovoT(): T;
}
