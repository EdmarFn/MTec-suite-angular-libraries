import { Field } from '../metadata-generator/field';
import { MetadataClass } from '../metadata-generator/metadata-class';
import { MetadataUtils } from '../metadata-generator/metadata-utils';
import { RepositoryMetadata } from '../metadata-generator/repository-metadata';
import { UtilsArray } from '../utils/UtilsArray';
import { FieldGroup } from './FieldGroup';

export class FieldGroupListBuilder {

    private constructor(private metadataClass: MetadataClass,
                        private repositoryMetadata: RepositoryMetadata,
                        private fieldGroups: FieldGroup[] = new Array<FieldGroup>()) {

    }

    static get(metadataClass: MetadataClass, repositoryMetadata: RepositoryMetadata, fieldGroups: FieldGroup[] = new Array<FieldGroup>()) {
        return new FieldGroupListBuilder(metadataClass, repositoryMetadata, fieldGroups);
    }

    adicionarFieldGroup(fields: Field[],
                        position: number,
                        title: string,
                        collapsable: boolean,
                        visibleByDefault: boolean) {
        this.fieldGroups.push({ fields, position, title, collapsable, visibleByDefault});
    }

    getFieldsQueFaltamNaListaDeFieldGroup(): Field[] {
        const listaFieldsReferencia = MetadataUtils.get(this.repositoryMetadata).getFieldsAsArray(this.metadataClass);
        if (this.fieldGroups.length === 0) {
            return listaFieldsReferencia;
        }
        const listaTodosFieldsDosFieldGroup = [];
        this.fieldGroups.forEach((fieldGroup: FieldGroup) => {
            UtilsArray.pushAll(listaTodosFieldsDosFieldGroup, fieldGroup.fields);
        });

        const fieldsQueFaltam: Field[] = UtilsArray
        .obterItensDaListaReferenciaQueFaltamNaLista(listaFieldsReferencia, listaTodosFieldsDosFieldGroup, 'name');
        return fieldsQueFaltam;
    }

    obterPrimeiraPosicaoDisponivelNaLista(): number {
        let i = 0;
        while (true) {
            if (!this.seTemFieldGroupComPosition(i)) {
                break;
            }
            i = i + 1;
        }
        return i;
    }

    seTemFieldGroupComPosition(position: number): boolean {
        const posicaoNoArray = UtilsArray.obterIndiceDoObjetoNaLista(this.fieldGroups, 'position', position);
        return posicaoNoArray !== -1;
    }

    build(): FieldGroup[] {
        if (this.fieldGroups.length === 0) {
            this.adicionarFieldGroup(MetadataUtils.get(this.repositoryMetadata).getFieldsAsArray(this.metadataClass), 0, null, false, true);
        } else {
            const fieldsQueFaltam = this.getFieldsQueFaltamNaListaDeFieldGroup();
            const posicaoDisponivel: number = this.obterPrimeiraPosicaoDisponivelNaLista();
            this.adicionarFieldGroup(fieldsQueFaltam, posicaoDisponivel, null, false, true);
        }
        UtilsArray.sortArrayByProperty(this.fieldGroups, 'position');
        return this.fieldGroups;
    }
}
