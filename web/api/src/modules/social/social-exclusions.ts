/**
 * "Bir daha önerme" listesi: panelden kalıcı olarak dışlanan blog yazısı / araç videosu.
 *
 * NEDEN VAR: Bekleyen (taslak, sırada, elle, hatalı) gönderi silinince kayıt tamamen düşer. Paylaşım sırası
 * (`pickNextItem`, `rotationOrder`) geçmiş kayıtlara bakarak "hiç paylaşılmamış" olanı seçtiğinden aynı
 * içerik bir sonraki turda yeniden önerilirdi. Burada tutulan kayıt, sıranın o içeriği atlamasını sağlar.
 *
 * Yayınlanmış gönderiye dokunulmaz; geri alma = kaydı silmek (içerik yeniden sıraya girer).
 */

import { prisma } from "../../lib/prisma.js";
import { canonicalLink } from "./social-link.js";

export type ExclusionKind = "blog" | "tool-reel";

export type ExclusionRow = {
  guid: string;
  kind: ExclusionKind;
  title: string;
  linkUrl: string;
  createdAt: string;
};

/** Araç videosu gönderilerinin kimlik öneki (`TOOL_REEL_PREFIX` ile aynı; döngüsel içe aktarım olmasın diye burada). */
export const exclusionKindOf = (guid: string): ExclusionKind =>
  guid.startsWith("tool-reel:") ? "tool-reel" : "blog";

/** Sıra seçicilerin kullandığı küme: dışlanan kimlikler + dışlanan adresler (aynı yazı TR/EN kimlikle gelebilir). */
export type ExcludedSet = { guids: Set<string>; links: Set<string> };

export async function loadExcluded(): Promise<ExcludedSet> {
  const rows = await prisma.socialExclusion.findMany({ select: { guid: true, linkUrl: true } });
  const guids = new Set<string>();
  const links = new Set<string>();
  for (const r of rows) {
    guids.add(r.guid);
    if (r.linkUrl) links.add(canonicalLink(r.linkUrl));
  }
  return { guids, links };
}

/** Besleme öğesi dışlandı mı? (kimlik ya da TR/EN adres eşleşmesi) */
export function isExcludedItem(set: ExcludedSet, item: { guid: string; link?: string; alt?: { link?: string } }): boolean {
  if (set.guids.has(item.guid)) return true;
  for (const link of [item.link, item.alt?.link]) {
    if (link && set.links.has(canonicalLink(link))) return true;
  }
  return false;
}

export async function listExclusions(): Promise<ExclusionRow[]> {
  const rows = await prisma.socialExclusion.findMany({ orderBy: { createdAt: "desc" } });
  return rows.map((r) => ({
    guid: r.guid,
    kind: r.kind === "tool-reel" ? "tool-reel" : "blog",
    title: r.title,
    linkUrl: r.linkUrl,
    createdAt: r.createdAt.toISOString(),
  }));
}

/** Dışlama kaydı ekler (varsa günceller). */
export async function addExclusion(input: { guid: string; title: string; linkUrl?: string }): Promise<void> {
  const data = { kind: exclusionKindOf(input.guid), title: input.title.slice(0, 300), linkUrl: input.linkUrl ?? "" };
  await prisma.socialExclusion.upsert({ where: { guid: input.guid }, create: { guid: input.guid, ...data }, update: data });
}

/** Geri al: içerik yeniden paylaşım sırasına girer. */
export async function removeExclusion(guid: string): Promise<boolean> {
  const r = await prisma.socialExclusion.deleteMany({ where: { guid } });
  return r.count > 0;
}
