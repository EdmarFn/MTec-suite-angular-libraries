import { getUrlFromDnsWhenLoaded } from '../mfIntegration/getDns';
export function getUrlRkMsCentralMercadoLivreWhenLoaded(): Promise<string> {
  return getUrlFromDnsWhenLoaded('rkMsCentralMercadolivre');
}


