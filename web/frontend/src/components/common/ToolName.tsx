import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { TOOLS } from "../../lib/toolCatalog";

/**
 * CÜMLE İÇİNDE ARAÇ ADI — araç adı sıradan bir kelime gibi okunmasın diye, simgesiyle
 * küçük bir etiket olarak yazılır. Cümlede araç adı geçen her yerde bu kullanılır.
 */
export function ToolName({ name, href }: { name: string; href?: string }) {
  const Icon = TOOLS.find((t) => t.tr.name === name || t.en.name === name)?.Icon;
  const body: ReactNode = (
    <>
      {Icon ? <Icon className="tool-name__icon" aria-hidden /> : null}
      {name}
      {href ? <ArrowRight className="tool-name__icon" aria-hidden /> : null}
    </>
  );
  return href ? <a href={href} className="tool-name tool-name--link">{body}</a> : <span className="tool-name">{body}</span>;
}

/** Metindeki «Araç Adı» parçalarını etikete çevirir (düğme adı «İndir» gibi olanlar düz kalır). */
export function ToolText({ text }: { text: string }) {
  return (
    <>
      {text.split(/(«[^»]+»)/).map((part, i) => {
        const name = /^«([^»]+)»$/.exec(part)?.[1];
        return name && name !== "İndir" && name !== "Download" ? <ToolName key={i} name={name} /> : part;
      })}
    </>
  );
}
