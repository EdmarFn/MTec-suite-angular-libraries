import { Field } from '../metadata-generator/field';
import { MetadataClass } from '../metadata-generator/metadata-class';
import { RepositoryMetadata } from '../metadata-generator/repository-metadata';
import { FieldGroup } from './FieldGroup';

export class FieldGroupListBuilder {

    private constructor(private metadataClass: MetadataClass,
                        private repositoryMetadata: RepositoryMetadata,
                        private fieldGroups: FieldGroup[] = new Array<FieldGroup>()) {

    }

    static get(metadataClass: MetadataClass, repositoryMetadata: RepositoryMetadata, fieldGroups: FieldGroup[] = new Array<FieldGroup>()) {
        return new FieldGroupListBuilder(metadataClass, repositoryMetadata, fieldGroups);
    }

    addFieldGroup(fieldGroup: FieldGroup) {
        this.fieldGroups.push(fieldGroup);
    }

    adicionarFieldGroup(fields: Field[],
                        position: number,
                        title: string,
                        collapsable: boolean,
                        visibleByDefault: boolean) {
        this.fieldGroups.push({ fields, position, title, collapsable, visibleByDefault});
    }

    build(): FieldGroup[] {
        if (this.fieldGroups.length === 0) {
            this.adicionarFieldGroup(this.metadataClass.fields, 0, null, false, true);
        }

        return this.fieldGroups;
    }
}
