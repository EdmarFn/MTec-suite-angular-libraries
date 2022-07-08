import { GrupoDeParametrosParaListagemLazy } from '@magmatec/mtec-simple-table-generic';

export interface ServiceComPaginacao {
  obterPaginaDeObjetos(parametrosParaBusca: GrupoDeParametrosParaListagemLazy): Promise<any>;
}
