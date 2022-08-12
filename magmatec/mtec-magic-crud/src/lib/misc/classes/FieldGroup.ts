import { Field } from '../metadata-generator/field';

export interface FieldGroup {
    fields: Field[];
    position: number;
    title: string;
    collapsable: boolean;
    visibleByDefault: boolean;
}
