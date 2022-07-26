import { Subject } from 'rxjs';
import { Identificavel } from '../utils/Identificavel';

export interface ServiceWithNomeRecurso {
    // tslint:disable-next-line:ban-types
    obterNomeRecurso(): String;
}
