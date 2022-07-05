import { UtilsObjeto } from './UtilsObjeto';
import { ItemDropDown } from './../../interfaces/utils/ItemDropDown';

export class UtilsArray {
    public static removerIndiceDeUmArray(array: Array<any>, indice: number) {
        array.splice(indice, 1);
    }

    public static obterArraySemItensRepetidos<T>(array: Array<T>): Array<T> {
      const arrayRetorno: Array<T> = new Array<T>();
      if(!array) {
        return arrayRetorno;
      }
      for (let index = 0; index < array.length; index++) {
        const element = array[index];
        if(arrayRetorno.indexOf(element) === -1) {
          arrayRetorno.push(element);
        }
      }

      return arrayRetorno;
    }

    public static removerObjetoDoArray<T>(array: Array<T>, objeto: T): void {
      const posicaoObjetoNoArray = array.indexOf(objeto);
      posicaoObjetoNoArray !== -1 && array.splice(posicaoObjetoNoArray, 1);
    }


    public static obterIndiceDoObjetoNaLista<T>(lista: Array<T>, chave: string, valor: any): number {
        if(!lista) {
            return -1;
        }

        for (let index: number = 0; index < lista.length; index++) {
            const element: T = lista[index];
            if (valor === UtilsObjeto.obterValorDeUmaPropriedadeNoObjeto(element, chave)) {
                return index;
            }
        }

        return -1;
    }

    public static obterIndiceDoObjetoNaListaPorFuncaoDeComparacao<T>(lista: Array<T>, funcaoDeComparacao: (T) => boolean): number {
      if(!lista) {
          return -1;
      }

      for (let index: number = 0; index < lista.length; index++) {
          const element: T = lista[index];
          if (funcaoDeComparacao(element)) {
              return index;
          }
      }

      return -1;
  }


  public static obterObjetoDaListaPorChaveEValor<T>(lista: Array<T>, chave: string, valor: any): T {
    const indice: number = UtilsArray.obterIndiceDoObjetoNaLista(lista, chave, valor);
    if(indice == -1) {
      return null;
    }
    return lista[indice];
  }

  public static listStringToDropdownItem(listString: Array<string>): Array<ItemDropDown>{
    const retorno = new Array<ItemDropDown>();
    listString.forEach((texto) => {
      retorno.push({value: texto, label: texto});
    });
    return retorno;
  }

  public static seAlgumNomeNoArrayDeStringIniciaComOTextoReferencia(array: Array<string>, textoReferencia: string) {
    if(!array) {
      return false;
    }
    for (let index = 0; index < array.length; index++) {
      const element: string = array[index];
      if(element.indexOf(textoReferencia) === 0) {
        return true;
      }
    }

  }


  public static seAlgumNomeNoArrayDeStringTemOMesmoInicioQueOTextoReferencia(array: Array<string>, textoReferencia: string) {
    if(!array || !textoReferencia) {
      return false;
    }
    for (let index = 0; index < array.length; index++) {
      const element: string = array[index];
      if(textoReferencia.indexOf(element) === 0) {
        return true;
      }
    }

  }
}