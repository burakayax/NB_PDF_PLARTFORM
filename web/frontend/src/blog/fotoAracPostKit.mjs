// Foto araç rehberlerinin ortak kurucusu. Her araç için bir TR + bir ÖZGÜN EN yazı üretir.
// Veri dosyaları: blogContentFotoAraclari1/2/3.mjs. EN metinler TR'nin çevirisi DEĞİL; farklı açı ve bölüm yapısı kullanır.

const DATE = "2026-12-07";

function blocks(c, lang) {
  const out = [{ t: "lead", x: c.lead }];
  for (const [h, b] of c.pre ?? []) {
    out.push({ t: "h2", x: h });
    out.push(Array.isArray(b) ? { t: "ul", items: b } : { t: "p", x: b });
  }
  out.push({ t: "h2", x: c.stepsTitle });
  out.push({ t: "steps", items: c.steps.map(([title, x]) => ({ title, x })) });
  out.push({ t: "cta", title: c.cta[0], x: c.cta[1], btn: lang === "tr" ? "Aracı aç" : "Open the tool", tool: c.toolPath });
  for (const [h, b] of c.post ?? []) {
    out.push({ t: "h2", x: h });
    out.push(Array.isArray(b) ? { t: "ul", items: b } : { t: "p", x: b });
  }
  if (c.tip) out.push({ t: "tip", x: c.tip });
  return out;
}

/** @returns {{ post: object, enSlug: string, carousel: object }} */
export function fotoPost(d) {
  const toolPath = `/tools/${d.tool}`;
  const side = (c, lang) => ({
    title: c.title,
    description: c.description,
    excerpt: c.excerpt,
    blocks: blocks({ ...c, toolPath }, lang),
    faq: c.faq.map(([q, a]) => ({ q, a })),
  });
  return {
    enSlug: d.enSlug,
    post: {
      slug: d.slug,
      date: DATE,
      updated: DATE,
      readMinutes: d.min ?? 4,
      tags: { tr: d.tags[0], en: d.tags[1] },
      accent: d.accent,
      tool: toolPath,
      tr: side(d.tr, "tr"),
      en: side(d.en, "en"),
    },
    carousel: d.car,
  };
}

export function fotoPosts(list) {
  const built = list.map(fotoPost);
  return {
    posts: built.map((b) => b.post),
    enSlugs: Object.fromEntries(built.map((b) => [b.post.slug, b.enSlug])),
    carousels: Object.fromEntries(built.map((b, i) => [b.post.slug, list[i].car])),
  };
}
