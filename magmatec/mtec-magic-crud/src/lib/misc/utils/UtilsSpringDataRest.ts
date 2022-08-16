import { ObjetoSpringDataRest } from '../interfaces/utils/ObjetoSpringDataRest';
import { PropertyWithTypeClassChangeable } from '../interfaces/PropertyWithTypeClassChangeable';
import { RepositoryMetadata } from '../metadata-generator/repository-metadata';
import { MetadataUtils } from '../metadata-generator/metadata-utils';
import { Field } from '../metadata-generator/field';

export class UtilsSpringDataRest {
/* tslint:disable */
  static getPropertiesOfObjectWithTypeClass<T extends ObjetoSpringDataRest>(repositoryMetadata: RepositoryMetadata,
                                                                            objeto: T,
                                                                            functionToCreateNewInstance: () => T)
                                                                            : PropertyWithTypeClassChangeable[] {
    const propriedadesWithClass = new Array<PropertyWithTypeClassChangeable>();
    const instanciaObjeto = functionToCreateNewInstance();
    const metadataUtils = MetadataUtils.get(repositoryMetadata);
    const nomeConstrutorDoInstanciaObjeto = instanciaObjeto.constructor.name;
    const metadataClass = metadataUtils.getClass(nomeConstrutorDoInstanciaObjeto);
    if(metadataClass === null) {
      throw new Error('Não foi possível obter uma metadataClass para o objeto cujo construtor tem o nome de ' + nomeConstrutorDoInstanciaObjeto);
    }
    const fieldsWithClassMapped = metadataUtils.getFieldsWithClassMapped(metadataClass);
    fieldsWithClassMapped.forEach((fieldWithClassMapped: Field) => {
      if (metadataUtils.ifFieldHasDecorator(fieldWithClassMapped, repositoryMetadata.Decorators.CompositeId)) {
        return;
      }
      if (objeto[fieldWithClassMapped.name]) {
        const valorDoField = (objeto[fieldWithClassMapped.name] as ObjetoSpringDataRest);
        // if (!(objeto[fieldWithClassMapped.name] as ObjetoSpringDataRest)._links
        // || !(objeto[fieldWithClassMapped.name] as ObjetoSpringDataRest)._links.self
        // || !(objeto[fieldWithClassMapped.name] as ObjetoSpringDataRest)._links.self.href) {
        //   console.error(['[ERROR - APP] Objeto definido na propriedade "'
        //   + fieldWithClassMapped.name + '" da Classe "'
        //   + objeto && objeto.constructor && objeto.constructor.name ? objeto.constructor.name : instanciaObjeto.constructor.name
        //   + '" não é um ObjetoSpringDataRest']);
        // } else {
        let novoValor: string | any = valorDoField
          && valorDoField._links
          && valorDoField._links.self
          ? valorDoField._links.self.href
          : null;
        if (!novoValor) {
            novoValor = objeto[fieldWithClassMapped.name];
          }
        propriedadesWithClass.push({name: fieldWithClassMapped.name,
            novoValor,
            enderecoHateoas: (objeto as ObjetoSpringDataRest)._links ?
            (objeto as ObjetoSpringDataRest)._links[fieldWithClassMapped.name].href
            : null});
        // }
      }
    });

    return propriedadesWithClass;
  }
}
