/**
 * "PDF kontrol ediliyor" belli bir süre sonra hâlâ sürüyorsa yanında küçük bir
 * amber bilgi yazısı gösterir: büyük dosyada kontrol uzun sürebilir, takılmadı.
 */
import { useEffect, useState } from "react";

export function SlowInspectHint({ text, afterMs = 8000 }: { text: string; afterMs?: number }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setShow(true), afterMs);
    return () => window.clearTimeout(t);
  }, [afterMs]);
  return show ? <span className="warning-text">{text}</span> : null;
}
