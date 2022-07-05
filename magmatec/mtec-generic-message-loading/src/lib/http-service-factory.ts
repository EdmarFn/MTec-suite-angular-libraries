import { RequestOptions, XHRBackend } from "@angular/http";
import { HttpService } from "./commons/services/http.service";

export class HttpServiceFactory {

    static httpService: HttpService = null;
}

export function getFactoryHttpService(backend: XHRBackend, options: RequestOptions) {
    HttpServiceFactory.httpService = HttpServiceFactory.httpService ? HttpServiceFactory.httpService : new HttpService(backend, options);
    return HttpServiceFactory.httpService;
}