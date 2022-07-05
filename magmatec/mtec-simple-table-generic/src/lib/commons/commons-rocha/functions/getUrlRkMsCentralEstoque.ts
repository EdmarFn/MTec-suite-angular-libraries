import { Dns } from '../mfIntegration/types/dns';
import { getUrlFromDnsWhenLoaded } from '../mfIntegration/getDns';
export function getUrlRkMsCentralEstoqueWhenLoaded(): Promise<string> {
  return getUrlFromDnsWhenLoaded('rkMsCentralEstoque');
}


