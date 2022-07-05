import { PaginaDeObjetos, InformacoesPaginacao } from '../pojos/PaginaDeObjetos';

export class UtilsObjeto {


  public static copiarPropriedadesDoObjetos<T>(objetoDestino: T, objetoOrigem: any) {
    // tslint:disable-next-line:no-unused-expression
    objetoOrigem && objetoDestino && Object.keys(objetoOrigem).forEach((propName) => objetoDestino[propName] = objetoOrigem[propName]);
  }

  public static seObjetoIsVazio(objeto): boolean {
    return objeto && Object.keys(objeto).length === 0;
  }


  public static seObjetosTemMesmosValoresNasSeguintesPropriedades <T>(
    objetoComparacao1: T, objetoComparacao2: T, ...nomesPropriedades: string[]): boolean {
    if (!objetoComparacao1 || !objetoComparacao2) {
      return false;
    }
    // tslint:disable-next-line:prefer-for-of
    for (let index = 0; index < nomesPropriedades.length; index++) {
      const nomePropriedade = nomesPropriedades[index];
      if (objetoComparacao1[nomePropriedade] !== objetoComparacao2[nomePropriedade]) {
        return false;
      }
    }
    return true;
  }


  public static seObjetoSoTemArraysVaziosEPropriedadesIndefinidas(objeto): boolean {
    if (UtilsObjeto.seObjetoIsVazio(objeto)) {
      return true;
    }

    let retorno = true;
    // tslint:disable-next-line:no-unused-expression
    objeto && Object.keys(objeto).forEach(key => {
      const propriedade: any = objeto[key];
      if ((!UtilsObjeto.isArray(propriedade) && propriedade)
      || (UtilsObjeto.isArray(propriedade) && (propriedade as Array<any>).length > 0)) {
        retorno = false;
      }
    });
    return retorno;
  }


  public static isArray(objeto) {
    return objeto && objeto.constructor && objeto.constructor.name === 'Array';
  }

  public static isPromise(objeto) {
    return objeto && objeto instanceof Promise;
  }

  public static obterValorDeUmaPropriedadeNoObjeto(objeto, nomePropriedade) {
    if (!nomePropriedade) {
      return null;
    }

    let retorno: any = null;
    const nomeCampoArray = (nomePropriedade as string).split('.');
    // tslint:disable-next-line:prefer-for-of
    for (let index = 0; index < nomeCampoArray.length; index++) {
      const pedacoNomeCampo = nomeCampoArray[index];
      if (UtilsObjeto.isArray(retorno)) {
        const novoRetorno = [];
        retorno.forEach(itemRetorno => novoRetorno.push(itemRetorno[pedacoNomeCampo]));
        retorno = novoRetorno;
      } else {
        retorno = retorno ? retorno[pedacoNomeCampo] : objeto[pedacoNomeCampo];
      }
      if (!retorno) {
        break;
      }
    }

    if (UtilsObjeto.isArray(retorno)) {
      return (retorno as Array<any>).join(', ');
    } else {
      return retorno;
    }
  }

  public static ifTypedObject(object): boolean {
    const retorno = object && object.constructor && object.constructor.name && object.constructor.name !== 'Object';
    return retorno;
  }

  public static ifArrayIsTypedObject(objects: Array<any>): boolean {
    let retorno = true;
    objects.forEach(o => {
      if (!this.ifTypedObject(o)) {
        retorno = false;
      }
    });

    return retorno;
  }

}
