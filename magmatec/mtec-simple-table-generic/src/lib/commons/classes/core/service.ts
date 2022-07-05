import { HttpClient } from '@angular/common/http';
import { GrupoDeParametrosParaListagemLazyBuilder } from './../pojos/GrupoDeParametrosParaListagemLazyBuilder';
import { GenericService, Parametro } from './generic.service';
import { Identificavel } from '../../interfaces/utils/Identificavel';
/*
* @author edmar
* Para ser utilizado com a arqback 1.2
**/
export abstract class Service<T extends Identificavel<any>> extends GenericService<T> {
  constructor(
    protected promiseEnderecoApiRest: Promise<string>,
// tslint:disable-next-line: deprecation
    protected http: HttpClient
  ) {
    super(promiseEnderecoApiRest, http);
  }

  protected obterEnderecoParaBuscaPorPaginaDeObjetos(): Promise<string> {
    return this.promiseEnderecoApiRest.then((enderecoApiRest: string) => {
      return enderecoApiRest + this.obterNomeRecurso() + '/page';
    });
  }

  public listarPorParametro(parametro: Parametro, flagDispararError404: boolean = false): Promise<T | Array<T>> {
    return this.listarPorParametros([parametro], flagDispararError404);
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



  protected obterEnderecoParaListarPorParametros(): Promise<string> {
    return this.promiseEnderecoApiRest.then((enderecoApiRest: string) => {
      return enderecoApiRest + this.obterNomeRecurso() + '/list';
    });

  }
}
