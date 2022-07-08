import { Component, OnInit, Inject } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { RepositoryMetadata } from '../../misc/metadata-generator/repository-metadata';
import { MetadataClass } from '../../misc/metadata-generator/metadata-class';
import { Field } from '../../misc/metadata-generator/field';
import { MetadataUtils } from '../../misc/metadata-generator/metadata-utils';
import { UtilsObjeto } from '../../misc/utils/UtilsObjeto';
import { BrainServiceType, getNameProvideBrainService } from '../../misc/interfaces/core/brain.service.type';
// tslint:disable:max-line-length
// tslint:disable:component-selector
@Component({
  selector: 'mtec-magic-form-primitive-type',
  templateUrl: './magic-form-primitive-type.component.html',
  styleUrls: ['./magic-form-primitive-type.component.scss']
})
export class MagicFormPrimitiveTypeComponent implements OnInit {

  edicaoForm: FormGroup;
  saveFunction: (item: any) => Promise<any>;
  afterSaveFunction: (item: any) => void;

  objectForm: any;

  constructor(private formBuilder: FormBuilder,
              public config: DynamicDialogConfig,
              public ref: DynamicDialogRef,
              @Inject(getNameProvideBrainService()) public brainService: BrainServiceType) { } // parece que o brainservice não é utilizado no projeto

  ngOnInit() {

    if (this.config.data) {
      this.saveFunction = this.config.data.saveFunction;
      this.afterSaveFunction = this.config.data.afterSave;
    }
    this.edicaoForm = this.construirForm();
  }
  obterFieldsDaMetadataClass(repositoryMetadata: RepositoryMetadata, metadataClass: MetadataClass): Field[] {
    return MetadataUtils.get(repositoryMetadata).getFieldsAsArray(metadataClass);
  }

  private construirForm(): FormGroup {
    const objetoToParameterGroup = {};
    // tslint:disable-next-line:no-string-literal
    objetoToParameterGroup['value'] =
      ['', Validators.required];
    return this.formBuilder.group(objetoToParameterGroup);
  }

  salvar(formGroup: FormGroup) {
    if (this.objectForm) {
      UtilsObjeto.copiarPropriedadesDoObjetos(this.objectForm, formGroup.value);
    } else {
      this.objectForm = formGroup.value.value;
    }
    if (!this.saveFunction) {
      throw new Error('Save function não foi informado');
    }

    this.saveFunction(this.objectForm).then(res => {
      this.fecharModal();
      this.afterSaveFunction(this.objectForm);
    });
  }

  fecharModal() {
    if (this.ref) {
      this.ref.close(this.objectForm);
    }
  }
}
