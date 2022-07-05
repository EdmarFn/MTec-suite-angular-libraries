export class UtilsListagemEnum {

  public static getListaSituacaoAlienacao(): Array<string> {
    const listaSituacaoAlienacao: string[] = [
      "Alienado",
      "Desalienado",
      "Substituido"
    ];
    return listaSituacaoAlienacao;
  }
}
