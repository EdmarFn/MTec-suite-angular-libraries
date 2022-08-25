/*
 * Public API Surface of mtec-magic-crud
 */

export * from './lib/mtec-magic-crud.module';
export * from './lib/misc/interfaces/core/brain.service.type';
export * from './lib/components/magic-form/magic-form.component';
export * from './lib/components/magic-crud/magic-crud.component';
export * from './lib/misc/interfaces/core/brain.service.type';
export * from './lib/misc/metadata-generator/repository-metadata';
export * from './lib/misc/interfaces/core/spring.boot.service';
export * from './lib/misc/metadata-generator/metadata-class';

// pasta annotations
export * from './lib/misc/metadata-generator/annotations/big-text';
export * from './lib/misc/metadata-generator/annotations/composite-id';
export * from './lib/misc/metadata-generator/annotations/default-value';
export * from './lib/misc/metadata-generator/annotations/disabled-to-edit';
export * from './lib/misc/metadata-generator/annotations/dropdown';
export * from './lib/misc/metadata-generator/annotations/generate-metadata';
export * from './lib/misc/metadata-generator/annotations/hidden-if-null-or-empty';
export * from './lib/misc/metadata-generator/annotations/id-piece';
export * from './lib/misc/metadata-generator/annotations/id';
export * from './lib/misc/metadata-generator/annotations/mapped-by';
export * from './lib/misc/metadata-generator/annotations/money';
export * from './lib/misc/metadata-generator/annotations/not-required';
export * from './lib/misc/metadata-generator/annotations/not-show-in-list';
export * from './lib/misc/metadata-generator/annotations/only-decimal';
export * from './lib/misc/metadata-generator/annotations/only-int';
export * from './lib/misc/metadata-generator/annotations/enable-search-in-list';
export * from './lib/misc/metadata-generator/annotations/label';
export * from './lib/misc/metadata-generator/annotations/cpf-mask';
export * from './lib/misc/metadata-generator/annotations/cep-mask';
export * from './lib/misc/metadata-generator/annotations/cnpj-mask';
export * from './lib/misc/metadata-generator/annotations/tel-mask';
export * from './lib/misc/metadata-generator/annotations/show-if';

// utils
export * from './lib/misc/interfaces/utils/Distinguivel';
export * from './lib/misc/interfaces/utils/Identificavel';
export * from './lib/misc/interfaces/utils/IdentificavelENomeavel';
export * from './lib/misc/interfaces/utils/ItemDropDown';
export * from './lib/misc/interfaces/utils/Nomeavel';
export * from './lib/misc/interfaces/utils/ObjetoSpringDataRest';
export * from './lib/misc/interfaces/utils/ObjetoSpringDataRestIdentificavel';
export * from './lib/misc/interfaces/utils/Versionavel';

// FieldGroup
export * from './lib/misc/classes/FieldGroup';
export * from './lib/misc/classes/FieldGroupListBuilder';
