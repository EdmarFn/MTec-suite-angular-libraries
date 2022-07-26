import { Subject } from 'rxjs';

export interface ServiceWithSubjectForSaveObjects {
    getSubjectParaObjetosSalvos(): Subject<any>;
    getSubjectParaErroAoSalvarObjetos(): Subject<any>;
}
