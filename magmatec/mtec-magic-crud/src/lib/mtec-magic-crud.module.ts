import { UtilsPirata } from './misc/utils/UtilsPirata';
import { ScrollPanelModule } from 'primeng/scrollpanel';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SimpleTableGenericModule } from '@magmatec/mtec-simple-table-generic';
import { AutoMessageGenericModule } from '@magmatec/mtec-auto-message-generic';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DynamicDialogModule } from 'primeng/dynamicdialog';
import { CheckboxModule } from 'primeng/checkbox';
import { ButtonModule } from 'primeng/button';
import { AccordionModule } from 'primeng/accordion';
import { ReactiveFormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { KeyFilterModule } from 'primeng/keyfilter';
import { CurrencyMaskModule } from 'ng2-currency-mask';
import { TooltipModule } from 'primeng/tooltip';
import { MagicCrudComponent } from './components/magic-crud/magic-crud.component';
import { MagicFormComponent } from './components/magic-form/magic-form.component';
import { MagicCrudPrimitiveTypeComponent } from './components/magic-crud-primitive-type/magic-crud-primitive-type.component';
import { MagicFormPrimitiveTypeComponent } from './components/magic-form-primitive-type/magic-form-primitive-type.component';
import { DisableControlDirective } from './components/directives/disable-control.directive';
import {InputMaskModule} from 'primeng/inputmask';
import { MagicFormFieldManagerComponent } from './components/magic-form/magic-form-field-manager/magic-form-field-manager.component';
import {CalendarModule} from 'primeng/calendar';
UtilsPirata.lancarErroSeSistemaPirata();

@NgModule({
  declarations: [
    MagicCrudComponent,
    MagicFormComponent,
    MagicCrudPrimitiveTypeComponent,
    MagicFormPrimitiveTypeComponent,
    DisableControlDirective,
    MagicFormFieldManagerComponent
  ],
  imports: [
    CommonModule,
    InputMaskModule,
    SimpleTableGenericModule,
    ScrollPanelModule,
    AutoMessageGenericModule,
    ConfirmDialogModule,
    DynamicDialogModule,
    CheckboxModule,
    ButtonModule,
    AccordionModule,
    ReactiveFormsModule,
    InputTextModule,
    DropdownModule,
    InputTextareaModule,
    KeyFilterModule,
    CurrencyMaskModule,
    TooltipModule,
    CalendarModule
  ],
  exports: [MagicCrudComponent, MagicFormComponent
  ]
})
export class MtecMagicCrudModule {}
