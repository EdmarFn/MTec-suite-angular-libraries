import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { SimpleTableGenericComponent } from './components/simple-table-generic.component';
import {KeyFilterModule} from 'primeng/keyfilter';
import {ButtonModule} from 'primeng/button';
import {TooltipModule} from 'primeng/tooltip';
import { CurrencyMaskModule, CurrencyMaskConfig } from 'ng2-currency-mask';
import { InputTextModule } from 'primeng/inputtext';
import { UtilsPirata } from './commons/interfaces/utils/UtilsPirata';

UtilsPirata.lancarErroSeSistemaPirata();

export const CustomCurrencyMaskConfig: CurrencyMaskConfig = {
  align: 'right',
  allowNegative: true,
  decimal: ',',
  precision: 2,
  prefix: '',
  suffix: '',
  thousands: '.'
};
@NgModule({
  imports: [CommonModule, TableModule, ButtonModule, CurrencyMaskModule, KeyFilterModule, TooltipModule, InputTextModule],
  declarations: [SimpleTableGenericComponent],
  providers: [{ provide: 'customCurrencyMaskConfig', useValue: CustomCurrencyMaskConfig }],
  exports: [SimpleTableGenericComponent]
})
export class SimpleTableGenericModule {}
