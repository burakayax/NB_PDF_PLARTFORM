/**
 * Demoda kapalı aracın ekranı açıkken true. Ekran dosya almaya kapalı olsa da (kilit çerçevesi),
 * sayfa genelinde dinleyen araçlar (yapıştırma gibi) bunu ikinci kapı olarak kontrol eder.
 */
let locked = false;

export function setDemoLocked(value: boolean): void {
  locked = value;
}

export function isDemoLocked(): boolean {
  return locked;
}
