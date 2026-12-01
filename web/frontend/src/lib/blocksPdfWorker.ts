/**
 * `blocksToPdf`'i arka planda çalıştırır. Worker kurulamaz ya da çökerse (eski tarayıcı,
 * güvenlik ayarı, bellek) aynı iş ana akışta yapılır: sayfa donar ama sonuç yine çıkar.
 * pdf-lib ana pakete girmesin diye dizgi modülü yalnız yedek yolda yüklenir.
 */
import type { BlocksPdfOptions } from "./blocksPdf";
import type { Block } from "./docText";

const direct = async (blocks: Block[], opts: BlocksPdfOptions) =>
  (await import("./blocksPdf")).blocksToPdf(blocks, opts);

export function blocksToPdfInBackground(blocks: Block[], opts: BlocksPdfOptions = {}): Promise<Uint8Array> {
  let worker: Worker;
  try {
    worker = new Worker(new URL("./blocksPdf.worker.ts", import.meta.url), { type: "module" });
  } catch {
    return direct(blocks, opts);
  }
  return new Promise<Uint8Array>((resolve, reject) => {
    // Her dönüştürmeye ayrı worker: iş bitince kapatılır, belleği geri verilir.
    const fallback = () => {
      worker.terminate();
      direct(blocks, opts).then(resolve, reject);
    };
    worker.onmessage = (e: MessageEvent) => {
      const data = e.data as { ok: boolean; result?: Uint8Array; errorMessage?: string };
      if (!data.ok || !data.result) return fallback();
      worker.terminate();
      resolve(data.result);
    };
    worker.onerror = fallback;
    try {
      worker.postMessage({ blocks, opts });
    } catch {
      fallback();
    }
  });
}
