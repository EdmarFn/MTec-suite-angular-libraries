import { DecoratorOccur } from './decorator-occur';
// import { Metadata } from '../../app/metadata';
import { Field } from './field';
import { RepositoryMetadata } from '././repository-metadata';
import { ParameterOfDecorator } from './parameter-decorator';
import { UtilsObjeto } from '../utils/UtilsObjeto';
import { MetadataClass } from './metadata-class';
import { Decorator } from './decorator';
import { ConfigLabel } from './annotations/label';
// import { Metadata } from 'src/app/metadata';




export class MetadataUtils {

  constructor(private metadata: RepositoryMetadata) {

  }

  getLabelOfField(field: Field): string {
    let retorno = field.name;
    const declaracaoDecoratorLabel = this.metadata.Decorators.Label;
    if (this.ifFieldHasDecorator(field, this.metadata.Decorators.Label)) {

      const configDefaultValue: ConfigLabel = this.getArgumentOfAnnotation(field,
          declaracaoDecoratorLabel,
          declaracaoDecoratorLabel.parameters.config) as ConfigLabel;
      retorno = configDefaultValue.name;
    }

    return retorno;
  }

  // tslint:disable-next-line:member-ordering
  public static toInstanceOfThisType(instanceWithoutType: any, metadataClass: MetadataClass): any {
    const instance = metadataClass.newInstance();
    UtilsObjeto.copiarPropriedadesDoObjetos(instance, instanceWithoutType);
    return instance;
  }

  // tslint:disable-next-line:member-ordering
  public static toArrayOfTypedObjects(objects: Array<any>, metadataClass: MetadataClass, flagVerifyIfNecessary?: boolean): Array<any> {
    const retorno = new Array<any>();
    if (flagVerifyIfNecessary && UtilsObjeto.ifArrayIsTypedObject(objects)) {
      return objects;
    }
    objects.forEach(o => {
      retorno.push(this.toInstanceOfThisType(o, metadataClass));
    });
    return retorno;
  }

  // tslint:disable-next-line:member-ordering
  static get(metadata: RepositoryMetadata) {
    return new MetadataUtils(metadata);
  }


  getFieldsAsArray(metadataClass: MetadataClass): Field[] {
    return this.getPropertiesAsArray(metadataClass.fields);
  }

  getFields(metadataClass: MetadataClass): Field[] {
    const fields = new Array<Field>();
    Object.keys(metadataClass.fields).forEach(key => {
      fields.push(metadataClass.fields[key] as Field);
    });
    return fields;
  }


  getField(metadataClass: MetadataClass, nameField: string): Field {
    let fieldRetorno: Field = null;
    this.getFields(metadataClass).forEach(field => {
      if (field.name === nameField) {
        fieldRetorno = field;
      }
    });
    return fieldRetorno;
  }

  getFieldsWithClassMapped(metadataClass: MetadataClass): Field[] {
    const fields = new Array<Field>();
    Object.keys(metadataClass.fields).forEach(key => {
      const field = metadataClass.fields[key] as Field;
      if (this.seCampoIsDeTipoMapeadoNoMetadata(field)
      || (this.ifFieldIsArray(field)
      && this.getClass(this.getGenericTypeOfArrayField(field)) !== null)) {
        fields.push(field);
      }
    });

    return fields;
  }

  getClass(nameClass: string) {
    const keys = Object.keys(this.metadata.Classes);
    let classEncontrada = null;
    keys.forEach(key => {
      const metadataClass = (this.metadata.Classes[key] as MetadataClass);
      if (metadataClass.name === nameClass) {
        classEncontrada = metadataClass;
        return;
      }
    });

    return classEncontrada;
  }

  getPropertiesAsArray(object: any): any[] {
    const arrayFields: Field[] = new Array<Field>();
    Object.keys(object).forEach(key => {
      arrayFields.push(object[key]);
    });
    return arrayFields;
  }

  ifFieldHasDecorator(field: Field, decorator: Decorator): boolean {
    const decoratorOccurOfField = this.getDecoratorOccurOfField(field, decorator);
    return decoratorOccurOfField !== null ? true : false;
  }

  getDecoratorOccurOfField(field: Field, decorator: Decorator): DecoratorOccur {
    let retorno: DecoratorOccur = null;
    if (!field || !field.decorators) {
      return retorno;
    }
    field.decorators.forEach((decoratorIterate: DecoratorOccur) => {
      if (decoratorIterate.name === decorator.name) {
        retorno = decoratorIterate;
      }
    });
    return retorno;
  }



  seTypeOfFieldIsSameSomeOtherClassInMetadata(field: Field) {
    if (this.getClassInMetadataThatRepresentsTypeOfField(field)) {
      return true;
    } else {
      return false;
    }
  }
  getClassInMetadataThatRepresentsTypeOfName(nomeTipoField: string): MetadataClass {
    const classes = this.metadata.Classes;
    let classeRetorno = null;
    Object.keys(classes).forEach(key => {
      if ((classes[key] as MetadataClass).name === nomeTipoField) {
        classeRetorno = classes[key] as MetadataClass;
        return;
      }
    });
    return classeRetorno;
  }
  getClassInMetadataThatRepresentsTypeOfField(field: Field): MetadataClass {
    const nomeTipoField = field.type;
    return this.getClassInMetadataThatRepresentsTypeOfName(nomeTipoField);
  }

  toMetadataClassOfArrayField(field: Field): MetadataClass {
    if (!this.ifFieldIsArray(field)) {
      return null;
    }
    const genericType = this.getGenericTypeOfArrayField(field);
    const metadaClass = this.getClassInMetadataThatRepresentsTypeOfName(genericType);
    return metadaClass;
  }

  toMetadataClass(field: Field, flagToSearchByGenericType?: boolean): MetadataClass {
    let resultado = this.getClassInMetadataThatRepresentsTypeOfName(field.type);
    if (!resultado && flagToSearchByGenericType) {
      resultado = this.toMetadataClassOfArrayField(field);
    }
    return resultado;
  }

  getMetadataClassWithSameName(name: string) {
    if (!name) {
      throw new Error('Name is null');
    }
    const classes = this.metadata.Classes;
    let classeRetorno = null;
    Object.keys(classes).forEach(key => {
      if ((classes[key] as MetadataClass).name === name) {
        classeRetorno = classes[key] as MetadataClass;
        return;
      }
    });
    return classeRetorno;
  }

  getMetadataClassOfObjectInstance(instanceObject: any): MetadataClass {
    return this.getMetadataClassWithSameName(instanceObject.constructor.name);
  }

  ifFieldIsArray(field: Field) {
    return field.type.indexOf('Array') !== -1;
  }

  ifFieldIsDate(field: Field) {
    return field.type.indexOf('Date') !== -1;
  }

  getGenericTypeOfArrayField(field: Field) {
    if (this.ifFieldIsArray(field)) {
      const match: Array<string> = field.type.match('[a-zA-Z]+[<]([a-zA-Z]+)[>]');
      if (!match || match.length < 2) {
        throw new Error('A busca pelo GenericType não retornou resultado');
      }

      return match[1];
    } else {
      throw new Error('Field is not Array type');
    }
  }

  seCampoIsDeTipoMapeadoNoMetadata(field: Field): boolean {
    if (field.type !== 'string' && field.type !== 'number' && this.seTypeOfFieldIsSameSomeOtherClassInMetadata(field)) {
    return true;
    } else {
      return false;
    }
  }

  getArgumentOfAnnotation(field: Field, decorator: Decorator, parameterDecorator: ParameterOfDecorator): any {
    if (!this.ifFieldHasDecorator(field, decorator)) {
      throw new Error('Field ' + field.name + ' não possui o decorator ' + decorator.name);
    }
    let retorno = null;
    const decoratorOccurOfField = this.getDecoratorOccurOfField(field, decorator);
    const indiceDoParametro = parameterDecorator.index;
    if (decoratorOccurOfField.arguments.length >= (indiceDoParametro + 1)) {
      retorno = decoratorOccurOfField.arguments[indiceDoParametro];
    }
    return retorno;
  }

  ifFieldTemAnotacaoReferenciandoValorDeOutroField(field: Field) {
    return this.getArrayOfFieldsQueAsAnotacoesDesteDependem(field).length > 0;
  }

  getArrayOfFieldsQueAsAnotacoesDesteDependem(field: Field): Array<string> {
    const regex = /[#]this[.](((?![}]).)+)[}]/g;
    const retorno = new Array<string>();
    field.decorators.forEach((decoratorInIt: DecoratorOccur) => {
      const declaration = decoratorInIt.declaration;
      let match = null;
      // tslint:disable-next-line:no-conditional-assignment
      while ((match = regex.exec(declaration)) !== null) {
        const nameFieldThatDepends = match[1];
        retorno.push(nameFieldThatDepends);
      }
    });
    return retorno;
  }

  seHasCompositeId(metadataClassOfObject: MetadataClass, repositoryMetadata): boolean {
    const metadataClassInner = metadataClassOfObject;
    const fieldCompositeId: Field = this
    .getFieldWithDecorator(metadataClassInner, repositoryMetadata.Decorators.CompositeId);
    return fieldCompositeId ? true : false;
  }

  seObjetoHasCompositeId(objeto, repositoryMetadata): boolean {
    const metadataClassInner = this.getMetadataClassOfObjectInstance(objeto);
    const fieldCompositeId: Field = this
    .getFieldWithDecorator(metadataClassInner, repositoryMetadata.Decorators.CompositeId);
    return fieldCompositeId ? true : false;
  }

  getFieldsWithDecorator(metadataClass: MetadataClass, decorator: Decorator): Array<Field> {
    const fieldsRetorno: Field[] = new Array<Field>();
    this.getFields(metadataClass).forEach((field: Field) => {
      if (this.ifFieldHasDecorator(field, decorator)) {
        fieldsRetorno.push(field);
      }
    });
    return fieldsRetorno;
  }

  getFieldWithDecorator(metadataClass: MetadataClass, decorator: Decorator): Field {
    const fieldsRetorno: Array<Field> = this.getFieldsWithDecorator(metadataClass, decorator);
    if (fieldsRetorno.length > 1) {
      throw new Error('Mais de um field com esse decorator foram encontrados. Classe: ' + metadataClass.name);
    }
    return fieldsRetorno.length === 1 ? fieldsRetorno[0] : null;
   }

}
