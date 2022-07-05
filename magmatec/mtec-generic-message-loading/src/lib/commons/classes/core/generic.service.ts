import { Inject } from "@angular/core";
import { Http } from "@angular/http";
import { Subject } from "rxjs";
import "rxjs/add/operator/map";
import { Identificavel } from "../../interfaces/utils/Identificavel";
import { PaginaDeObjetos } from "../pojos/PaginaDeObjetos";
import { UtilsJson } from "../uteis/UtilsJson";
import { ServiceComPaginacao } from "../../interfaces/core/service-with-paginacao.interface";
import { ServiceWithSubjectForCrud } from "../../interfaces/core/service-with-subject-for-crud.interface";
import { GrupoDeParametrosParaListagemLazy } from '../pojos/GrupoDeParametrosParaListagemLazy';
import { ServiceWithNomeRecurso } from '../../interfaces/core/service-with-nome-recurso';
import param from "../../../../../node_modules/jquery-param/jquery-param";

export abstract class GenericService<T extends Identificavel<any>>
  implements
    ServiceComPaginacao,
    ServiceWithSubjectForCrud<T>,
    ServiceWithNomeRecurso {
  private novoObjetoSalvoSubject = new Subject<T>();
  private objetoRemovidoSubject = new Subject<T>();
  private erroRemocaoObjetoSubject = new Subject<T>();
  private erroAoSalvarObjetoSubject = new Subject<T>();
  private erroAoFazerLoadDeObjetosSubject = new Subject<T>();

  constructor(
    @Inject('sufixoEnderecosRest') protected sufixoEnderecosRest: string,
    protected http: Http
  ) {}
  obterTodos() {
    return this.http
      .get(this.sufixoEnderecosRest + this.obterNomeRecurso())
      .toPromise()
      .then(
        res => {
          const entidadeJson: PaginaDeObjetos<T> = res.json();
          const entidadesRetorno: Array<T> = this.obterInstancias(
            entidadeJson.objetos
          );
          this.rodarPosLoad(entidadesRetorno);
          return entidadesRetorno;
        },
        error => {
          this.getSubjectParaErroAoFazerLoadDeObjetos().next(error);
          throw error;
        }
      );
  }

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
    const getHttp = this.http.get(
      this.sufixoEnderecosRest +
        this.obterNomeRecurso() +
        '/?' +
        this.convertObjectToUrlParams(parametrosParaBusca)
    );

    return getHttp.toPromise().then(
      res => {
        const entidadeJson: PaginaDeObjetos<T> = res.json();
        const criarNovoT = this.criarNovoT;
        criarNovoT.bind(this);
        return UtilsJson.criarListaDeObjetosPaginadosFromJSONDoMesmoTipo(
          entidadeJson,
          criarNovoT
        );
      },
      error => {
        this.getSubjectParaErroAoFazerLoadDeObjetos().next(error);
        throw error;
      }
    );
  }

  convertObjectToUrlParams(objeto: any): String {
    return decodeURIComponent(param(objeto))
      .split('[]')
      .join('');
  }

  excluir(id) {
    return this.http
      .delete(this.sufixoEnderecosRest + this.obterNomeRecurso() + '/' + id)
      .toPromise()
      .then(
        resultado => {
          this.objetoRemovidoSubject.next(id);
          return resultado;
        },
        error => {
          this.getSubjectParaErroAoExcluirObjetos().next(error);
          throw error;
        }
      );
  }

  obter(id) {
    return this.http
      .get(this.sufixoEnderecosRest + this.obterNomeRecurso() + '/' + id)
      .toPromise()
      .then(
        res => {
          const entidade: T = this.obterNovaInstanciaComOsDadosDoObjetoReferencia(
            res.json()
          );
          this.depoisDeCarregarCadaEntidade(entidade);
          return entidade;
        },
        error => {
          this.getSubjectParaErroAoFazerLoadDeObjetos().next(error);
          throw error;
        }
      );
  }

  incluir(objeto: T): Promise<T> {
    this.antesDeIncluirEAlterar(objeto);
     return <any> this.http
      .post(this.sufixoEnderecosRest + this.obterNomeRecurso() + '/', objeto)
      .toPromise()
      .then(
        resultado => {
          this.novoObjetoSalvoSubject.next(objeto);
          return resultado;
        },
        error => {
          this.getSubjectParaErroAoSalvarObjetos().next(error);
          throw error;
        }
      );
  }

  salvar(objeto: T): Promise<T> {
    if (objeto.getId()) {
      return this.alterar(objeto).then(resultado => resultado, error => error);
    } else {
      return this.incluir(objeto).then(resultado => resultado, error => error);
    }
  }

  alterar(objeto: T): Promise<T> {
    this.antesDeIncluirEAlterar(objeto);
    return <any> this.http
      .put(this.sufixoEnderecosRest + this.obterNomeRecurso() + '/', objeto)
      .toPromise()
      .then(
        resultado => {
          this.novoObjetoSalvoSubject.next(objeto);
          return resultado;
        },
        error => {
          this.getSubjectParaErroAoSalvarObjetos().next(error);
          throw error;
        }
      );
  }

  getSubjectParaObjetosSalvos(): Subject<T> {
    return this.novoObjetoSalvoSubject;
  }
  getSubjectParaRemocaoDeObjetos(): Subject<T> {
    return this.objetoRemovidoSubject;
  }

  getSubjectParaErroAoSalvarObjetos(): Subject<T> {
    return this.erroAoSalvarObjetoSubject;
  }
  getSubjectParaErroAoExcluirObjetos(): Subject<T> {
    return this.erroRemocaoObjetoSubject;
  }

  getSubjectParaErroAoFazerLoadDeObjetos(): Subject<T> {
    return this.erroAoFazerLoadDeObjetosSubject;
  }

  protected obterNovaInstanciaComOsDadosDoObjetoReferencia(objetoReferencia: T) {
    const entidade = this.criarNovoT();
    UtilsJson.fillFromJSON(entidade, objetoReferencia);
    return entidade;
  }

  protected antesDeIncluirEAlterar(objeto: T) {}

  public abstract obterNomeRecurso(): String;

  protected depoisDeCarregarCadaEntidade(entidade: T): void {}

  protected abstract criarNovoT(): T;
}
