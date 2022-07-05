import { Dns } from './types/dns';
const nomeRegistryOfDns = 'mfIntegration-dns';

export function getDnsWhenLoaded(): Promise<Dns> {
  return new Promise<Dns>((resolve, reject) => {
    getDnsByTimeout((dns: Dns) => resolve(dns));
  });
}

export function getUrlFromDnsWhenLoaded(namePropertyDns: string): Promise<string> {
  return getDnsWhenLoaded().then((dns: Dns) => {
    return dns[namePropertyDns];
  });
}

function getDnsByTimeout(callback: (dns: Dns) => void, timeout: number = 200): void {
  const dns: Dns = getDns();
  if (dns) {
    callback(dns);
  } else {
    console.log('[DNS] Tentativa de obtenção do dns sem sucesso');
    setTimeout(() => getDnsByTimeout(callback, timeout), timeout);
  }
}

function getDns(): Dns {
  const dns: string = window.localStorage.getItem(nomeRegistryOfDns);
  if (dns) {
    return JSON.parse(dns);
  }
  return null;
}
