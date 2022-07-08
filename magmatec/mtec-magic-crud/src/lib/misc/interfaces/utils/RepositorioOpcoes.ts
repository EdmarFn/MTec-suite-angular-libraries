import { MetadataClass } from '../../metadata-generator/metadata-class';
import { ItemDropDown } from './ItemDropDown';

export  interface RepositorioOpcoes {
  chave: MetadataClass | string;
  itemsDisponiveisEscolha: ItemDropDown[];
}
