import { getUrlFromDnsWhenLoaded } from '../mfIntegration/getDns';
export function getUrlRkMsCentralVendasWhenLoaded(): Promise<string> {
  return getUrlFromDnsWhenLoaded('rkMsCentralVendas');
}


