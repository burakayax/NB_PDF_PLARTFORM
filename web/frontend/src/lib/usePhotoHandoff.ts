import { useEffect, useRef } from "react";
import { takePhotoHandoff } from "./photoNext";

/** Hedef araç açılınca, önceki araçtan gönderilen fotoğrafı alır. */
export function usePhotoHandoff(slug: string, onFiles: (files: File[]) => void): void {
  const ref = useRef(onFiles);
  ref.current = onFiles;
  useEffect(() => {
    // Bir tık gecikme: geliştirme kipindeki çift bağlanmada dosya boşa harcanmasın.
    const t = window.setTimeout(() => {
      const files = takePhotoHandoff(slug);
      if (files) ref.current(files);
    }, 0);
    return () => window.clearTimeout(t);
  }, [slug]);
}
