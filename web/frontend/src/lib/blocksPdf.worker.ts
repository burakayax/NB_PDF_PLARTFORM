/**
 * Web Worker — metin → PDF dizgisini arayüzden AYRI çalıştırır; büyük belgede sayfa donmaz.
 * Mantık `blocksPdf.ts`'te tek yerdedir.
 */
import { blocksToPdf, type BlocksPdfOptions } from "./blocksPdf";
import type { Block } from "./docText";

// Worker global'i — webworker lib'i (DOM ile çakışabilir) yerine minimal tipleme.
const ctx = self as unknown as {
  onmessage: ((e: MessageEvent) => void) | null;
  postMessage: (message: unknown, transfer?: Transferable[]) => void;
};

ctx.onmessage = async (e: MessageEvent) => {
  const { blocks, opts } = e.data as { blocks: Block[]; opts: BlocksPdfOptions };
  try {
    const result = await blocksToPdf(blocks, opts);
    ctx.postMessage({ ok: true, result }, [result.buffer]);
  } catch (err) {
    ctx.postMessage({ ok: false, errorMessage: err instanceof Error ? err.message : String(err) });
  }
};
