import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, Loader2, MessageSquareWarning, RefreshCw, Star } from "lucide-react";

import { saasFetch } from "../../api/saasHttp";
import { TOOL_SEO } from "../../seo/seoContent.mjs";

/**
 * Araç puanları — yönetim görünümü.
 *
 * NEDEN VAR: Düşük puan tek başına bir şey söylemez; asıl bilgi kullanıcının
 * NEDEN düşük verdiğidir. Bu ekran ikisini yan yana koyar: hangi araç zayıf ve
 * o araçta insanlar ne yazmış.
 *
 * SIRALAMA KASITLI: Ortalaması en düşük araç en üstte. Panel bir övünme tablosu
 * değil, düzeltilecek işler listesi; en iyi aracı üstte göstermenin kimseye
 * faydası yok.
 */

/**
 * Araç kimliğinin okunur karşılığı.
 *
 * Panel ham kimlikleri ("pdf-ozetle") gösteriyordu; düşük puan alan aracı
 * ararken bunları çözmek gereksiz iş. Ad, sayfaların kendi başlığından gelir —
 * ayrı bir liste tutulsaydı yeni araç eklendiğinde unutulurdu.
 */
function toolName(slug: string): string {
  return TOOL_SEO[slug]?.tr?.h1 ?? slug;
}

type Distribution = Record<"1" | "2" | "3" | "4" | "5", number>;

type ToolRow = {
  toolSlug: string;
  ratingValue: number;
  ratingCount: number;
  publishable: boolean;
  distribution: Distribution;
  lastAt: string | null;
};

type Complaint = {
  id: string;
  toolSlug: string;
  canReply: boolean;
  replyTo: string | null;
  repliedAt: string | null;
  replyText: string | null;
  value: number;
  comment: string;
  createdAt: string;
};

type Payload = {
  publicRatings?: boolean;
  minRatingsToPublish: number;
  commentAskedBelow: number;
  bestRating: number;
  totals: { ratings: number; comments: number; maxComments: number; toolsRated: number; average: number; publishable: number };
  tools: ToolRow[];
  comments: Complaint[];
};

/** Yorumu sil: yalnız yazı gider, yıldız ve puan sayısı kalır. İki adımlı. */
function DeleteComment({ id, accessToken, onDone }: { id: string; accessToken: string; onDone: () => void }) {
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const run = async () => {
    setBusy(true);
    setErr(null);
    try {
      const res = await saasFetch(`/api/admin/tool-ratings/${encodeURIComponent(id)}/comment`, {
        method: "DELETE",
        headers: { authorization: `Bearer ${accessToken}` },
      });
      if (!res.ok) throw new Error((await res.json().catch(() => null))?.message ?? "Silinemedi.");
      onDone();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Silinemedi.");
      setBusy(false);
    }
  };
  return (
    <span className="inline-flex flex-wrap items-center gap-2 text-[11px]">
      {!confirm ? (
        <button type="button" onClick={() => setConfirm(true)} className="text-[var(--pv-soluk)] underline hover:text-[var(--pv-kirmizi)]">
          Yorumu sil
        </button>
      ) : (
        <>
          <span className="text-[var(--pv-sari)]">Yorum silinecek, yıldız kalacak. Emin misiniz?</span>
          <button
            type="button"
            disabled={busy}
            onClick={() => void run()}
            className="rounded-lg bg-rose-600 px-2.5 py-1 font-semibold text-white disabled:opacity-50"
          >
            {busy ? "Siliniyor…" : "Evet, sil"}
          </button>
          <button type="button" onClick={() => setConfirm(false)} className="text-[var(--pv-yazi)] hover:text-[var(--pv-yazi)]">
            Vazgeç
          </button>
        </>
      )}
      {err ? <span className="text-[var(--pv-kirmizi)]">{err}</span> : null}
    </span>
  );
}

/** Yoruma elle yanıt: metin yazılır, iki adımda (Gönder → Evet, gönder) tek kişiye gider. */
function ReplyBox({
  comment,
  accessToken,
  onSent,
}: {
  comment: Complaint;
  accessToken: string;
  onSent: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  if (!comment.canReply) {
    return <p className="mt-1.5 text-[11px] text-[var(--pv-soluk)]">Yanıt adresi bırakılmamış.</p>;
  }

  const send = async () => {
    setBusy(true);
    setErr(null);
    try {
      const res = await saasFetch(`/api/admin/tool-ratings/${encodeURIComponent(comment.id)}/reply`, {
        method: "POST",
        headers: { authorization: `Bearer ${accessToken}`, "content-type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => null))?.message ?? "Gönderilemedi.");
      setOpen(false);
      setConfirm(false);
      setText("");
      onSent();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Gönderilemedi.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-2">
      <div className="flex flex-wrap items-center gap-2 text-[11px]">
        <span className="text-[var(--pv-soluk)]">Yanıt adresi: <span className="text-[var(--pv-yazi)]">{comment.replyTo}</span></span>
        {comment.repliedAt ? (
          <span className="rounded-full bg-[var(--pv-yesil-z)] px-2 py-0.5 font-semibold text-[var(--pv-yesil)]">
            Yanıtlandı · {formatDate(comment.repliedAt)}
          </span>
        ) : null}
        {!open ? (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="rounded-lg border border-[var(--pv-ana)] px-2.5 py-1 font-semibold text-[var(--pv-ana)] hover:bg-[var(--pv-ana-z)]"
          >
            {comment.repliedAt ? "Tekrar yanıtla" : "Yanıtla"}
          </button>
        ) : null}
      </div>
      {comment.replyText ? (
        <p className="mt-1.5 whitespace-pre-wrap rounded-lg bg-[var(--pv-yuzey2)] px-3 py-2 text-[12px] text-[var(--pv-yazi)]">
          {comment.replyText}
        </p>
      ) : null}
      {open ? (
        <div className="mt-2 space-y-2">
          <textarea
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setConfirm(false);
            }}
            rows={5}
            maxLength={3000}
            placeholder="Örn: Merhaba, yazdığınız eksiği düzelttik. Tekrar denemenizi rica ederiz."
            className="w-full rounded-lg border border-[var(--pv-cizgi)] bg-[var(--pv-yuzey2)] px-3 py-2 text-[13px] text-[var(--pv-yazi)] outline-none placeholder:text-[var(--pv-soluk)] focus:border-[var(--pv-ana)]"
          />
          {err ? <p className="text-[12px] text-[var(--pv-kirmizi)]">{err}</p> : null}
          <div className="flex flex-wrap items-center gap-2">
            {!confirm ? (
              <button
                type="button"
                disabled={text.trim().length < 5 || busy}
                onClick={() => setConfirm(true)}
                className="rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 px-3 py-1.5 text-[12px] font-semibold text-white disabled:opacity-40"
              >
                Gönder
              </button>
            ) : (
              <>
                <span className="text-[12px] text-[var(--pv-sari)]">{comment.replyTo} adresine gidecek. Emin misiniz?</span>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void send()}
                  className="rounded-lg bg-emerald-600 px-3 py-1.5 text-[12px] font-semibold text-white disabled:opacity-50"
                >
                  {busy ? "Gönderiliyor…" : "Evet, gönder"}
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setConfirm(false);
              }}
              className="rounded-lg px-3 py-1.5 text-[12px] text-[var(--pv-yazi)] hover:text-[var(--pv-yazi)]"
            >
              Vazgeç
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

const CARD = "rounded-2xl border border-[var(--pv-cizgi)] bg-[var(--pv-yuzey)]";

/** "Yeni" yorum: son 7 gün. */
const NEW_DAYS = 7;

type StatusFilter = "all" | "new" | "awaiting" | "replied" | "noaddress";
type SortKey = "newest" | "oldest" | "lowest";

const STATUS_LABELS: Record<StatusFilter, string> = {
  all: "Tümü",
  new: "Yeni (7 gün)",
  awaiting: "Cevap bekleyen",
  replied: "Yanıtlanan",
  noaddress: "Adres yok",
};

function isNew(c: Complaint, now: number): boolean {
  return now - new Date(c.createdAt).getTime() <= NEW_DAYS * 86_400_000;
}

function matchesStatus(c: Complaint, status: StatusFilter, now: number): boolean {
  switch (status) {
    case "new":
      return isNew(c, now);
    case "awaiting":
      return c.canReply && !c.repliedAt;
    case "replied":
      return Boolean(c.repliedAt);
    case "noaddress":
      return !c.canReply;
    default:
      return true;
  }
}

function chipClass(active: boolean): string {
  return `rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
    active
      ? "border-[var(--pv-ana)] bg-[var(--pv-ana-z)] text-[var(--pv-ana)]"
      : "border-[var(--pv-cizgi)] text-[var(--pv-yazi)] hover:bg-[var(--pv-yuzey2)]"
  }`;
}

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString("tr-TR", { day: "2-digit", month: "short", year: "numeric" });
  } catch {
    return "—";
  }
}

/** Ortalamaya göre renk: kırmızı uyarı, kehribar izle, yeşil iyi. */
function toneFor(value: number): { text: string; bar: string; ring: string } {
  if (value < 3) return { text: "text-[var(--pv-kirmizi)]", bar: "bg-rose-400", ring: "border-[var(--pv-kirmizi)]" };
  if (value < 4) return { text: "text-[var(--pv-sari)]", bar: "bg-amber-400", ring: "border-[var(--pv-sari-c)]" };
  return { text: "text-[var(--pv-yesil)]", bar: "bg-emerald-400", ring: "border-[var(--pv-yesil)]" };
}

function Stars({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value} / 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          style={{ width: size, height: size }}
          className={n <= Math.round(value) ? "fill-amber-400 text-[var(--pv-sari)]" : "text-[var(--pv-soluk)]"}
        />
      ))}
    </span>
  );
}

/** Puan dağılımı — 5'ten 1'e ince çubuklar. Ortalamanın nereden geldiğini gösterir. */
function DistributionBars({ distribution, total }: { distribution: Distribution; total: number }) {
  return (
    <div className="space-y-1">
      {(["5", "4", "3", "2", "1"] as const).map((k) => {
        const n = distribution[k] ?? 0;
        const pct = total > 0 ? Math.round((n / total) * 100) : 0;
        return (
          <div key={k} className="flex items-center gap-2">
            <span className="w-3 text-right text-[10px] text-[var(--pv-soluk)]">{k}</span>
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--pv-yuzey2)]">
              <div
                className={`h-full rounded-full ${Number(k) >= 4 ? "bg-[var(--pv-yesil-z)]" : Number(k) === 3 ? "bg-[var(--pv-sari-z)]" : "bg-[var(--pv-kirmizi-z)]"}`}
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="w-6 text-right text-[10px] tabular-nums text-[var(--pv-soluk)]">{n}</span>
          </div>
        );
      })}
    </div>
  );
}

export function ToolRatingsTab({ accessToken }: { accessToken: string }) {
  const [data, setData] = useState<Payload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<StatusFilter>("all");
  const [stars, setStars] = useState<number | null>(null);
  const [toolFilter, setToolFilter] = useState("");
  const [sort, setSort] = useState<SortKey>("newest");
  const [query, setQuery] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await saasFetch("/api/admin/tool-ratings?limit=200", {
        headers: { authorization: `Bearer ${accessToken}` },
      });
      if (!res.ok) throw new Error(await res.text());
      setData((await res.json()) as Payload);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Puanlar yüklenemedi.");
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading && !data) {
    return (
      <div className="flex items-center justify-center py-24 text-[var(--pv-soluk)]">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Yükleniyor…
      </div>
    );
  }

  if (error) {
    return (
      <div className={`${CARD} mx-6 my-6 p-6 text-center`}>
        <AlertTriangle className="mx-auto h-6 w-6 text-[var(--pv-sari)]" />
        <p className="mt-2 text-sm text-[var(--pv-yazi)]">{error}</p>
        <button type="button" onClick={() => void load()} className="mt-3 text-sm text-[var(--pv-ana)] underline">
          Yeniden dene
        </button>
      </div>
    );
  }

  const empty = !data || data.tools.length === 0;

  // Süzgeçler yüklü listede (en yeni 200 yorum) çalışır; sayılar da buna göre.
  const now = Date.now();
  const allComments = data?.comments ?? [];
  const statusCounts: Record<StatusFilter, number> = {
    all: allComments.length,
    new: allComments.filter((c) => matchesStatus(c, "new", now)).length,
    awaiting: allComments.filter((c) => matchesStatus(c, "awaiting", now)).length,
    replied: allComments.filter((c) => matchesStatus(c, "replied", now)).length,
    noaddress: allComments.filter((c) => matchesStatus(c, "noaddress", now)).length,
  };
  const commentTools = Array.from(new Set(allComments.map((c) => c.toolSlug))).sort((a, b) =>
    toolName(a).localeCompare(toolName(b), "tr"),
  );
  const q = query.trim().toLocaleLowerCase("tr");
  const visible = allComments
    .filter(
      (c) =>
        matchesStatus(c, status, now) &&
        (stars === null || c.value === stars) &&
        (toolFilter === "" || c.toolSlug === toolFilter) &&
        (q === "" || c.comment.toLocaleLowerCase("tr").includes(q)),
    )
    .sort((a, b) => {
      if (sort === "lowest") return a.value - b.value || b.createdAt.localeCompare(a.createdAt);
      const diff = a.createdAt.localeCompare(b.createdAt);
      return sort === "oldest" ? diff : -diff;
    });
  const filtersActive = status !== "all" || stars !== null || toolFilter !== "" || q !== "";
  const resetFilters = () => {
    setStatus("all");
    setStars(null);
    setToolFilter("");
    setQuery("");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-black tracking-tight text-[var(--pv-yazi)]">Araç puanları</h2>
          <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-[var(--pv-yazi)]">
            Kullanıcılar işlem biter bitmez puan veriyor. 4 yıldızın altında «ne olmadı?» sorusu
            açılıyor; yazdıkları aşağıda.
          </p>
          {data?.publicRatings ? null : (
            <p className="mt-2 max-w-2xl text-[12px] leading-relaxed text-[var(--pv-sari)]">
              Puanlar herkese kapalı: ortalama ve oy sayısı ne ziyaretçiye ne Google'a gösterilir. Yalnız burada görünür.
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => void load()}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-[var(--pv-cizgi)] px-3 py-2 text-[13px] text-[var(--pv-yazi)] transition hover:bg-[var(--pv-yuzey2)]"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Yenile
        </button>
      </div>

      {/* Özet */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Toplam puan", value: data?.totals.ratings ?? 0 },
          { label: "Saklanan yorum", value: `${data?.totals.comments ?? 0} / ${data?.totals.maxComments ?? 200}` },
          { label: "Puanlanan araç", value: data?.totals.toolsRated ?? 0 },
          { label: "Genel ortalama", value: data?.totals.average ?? 0, stars: true },
        ].map((k) => (
          <div key={k.label} className={`${CARD} p-4`}>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--pv-soluk)]">{k.label}</p>
            <p className="mt-1 text-2xl font-black tabular-nums text-[var(--pv-yazi)]">{k.value}</p>
            {k.stars && typeof k.value === "number" && k.value > 0 ? (
              <div className="mt-1">
                <Stars value={k.value} />
              </div>
            ) : null}
          </div>
        ))}
      </div>

      {empty ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--pv-cizgi)] px-6 py-16 text-center">
          <Star className="h-8 w-8 text-[var(--pv-soluk)]" />
          <p className="mt-3 text-sm font-semibold text-[var(--pv-yazi)]">Henüz puan yok</p>
          <p className="mt-1 max-w-md text-[13px] text-[var(--pv-yazi)]">
            Kullanıcılar araçları kullanıp sonuç ekranına ulaştıkça puanlar burada birikecek.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          {/* Araç tablosu */}
          <div className={CARD}>
            <div className="border-b border-[var(--pv-cizgi)] px-5 py-3">
              <p className="text-[13px] font-bold text-[var(--pv-yazi)]">Araçlar</p>
              <p className="text-[11px] text-[var(--pv-soluk)]">En düşük ortalama üstte — düzeltilecek yer orası.</p>
            </div>
            <div className="divide-y divide-[var(--pv-cizgi)]">
              {data?.tools.map((t) => {
                const tone = toneFor(t.ratingValue);
                return (
                  <div key={t.toolSlug} className="grid grid-cols-[minmax(0,1fr)_120px] items-center gap-4 px-5 py-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate text-[13px] font-semibold text-[var(--pv-yazi)]">{toolName(t.toolSlug)}</span>
                        <span className="truncate font-mono text-[11px] text-[var(--pv-soluk)]">{t.toolSlug}</span>
                        {!data?.publicRatings ? null : t.publishable ? (
                          <span className="rounded-full border border-[var(--pv-yesil)] bg-[var(--pv-yesil-z)] px-2 py-0.5 text-[10px] font-semibold text-[var(--pv-yesil)]">
                            yıldız yayında
                          </span>
                        ) : (
                          <span className="rounded-full border border-[var(--pv-cizgi)] px-2 py-0.5 text-[10px] text-[var(--pv-yazi)]">
                            {(data?.minRatingsToPublish ?? 10) - t.ratingCount} puan kaldı
                          </span>
                        )}
                      </div>
                      <div className="mt-1.5 flex items-center gap-2">
                        <span className={`text-lg font-black tabular-nums ${tone.text}`}>
                          {t.ratingValue.toFixed(1)}
                        </span>
                        <Stars value={t.ratingValue} />
                        <span className="text-[11px] text-[var(--pv-soluk)]">
                          {t.ratingCount} puan · son {formatDate(t.lastAt)}
                        </span>
                      </div>
                    </div>
                    <DistributionBars distribution={t.distribution} total={t.ratingCount} />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Şikâyetler */}
          <div className={CARD}>
            <div className="border-b border-[var(--pv-cizgi)] px-5 py-3">
              <p className="flex items-center gap-2 text-[13px] font-bold text-[var(--pv-yazi)]">
                <MessageSquareWarning className="h-4 w-4 text-[var(--pv-sari)]" /> Ne ters gitti?
              </p>
              <p className="text-[11px] text-[var(--pv-soluk)]">
                Her puanda yazılan yorumlar, en yeniden eskiye. E-posta bırakanlara buradan elle yanıt verebilirsiniz.
              </p>
            </div>
            {allComments.length > 0 ? (
              <div className="space-y-2.5 border-b border-[var(--pv-cizgi)] px-5 py-3">
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Durum süzgeci">
                  {(Object.keys(STATUS_LABELS) as StatusFilter[]).map((k) => (
                    <button key={k} type="button" onClick={() => setStatus(k)} className={chipClass(status === k)}>
                      {STATUS_LABELS[k]} · {statusCounts[k]}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Yıldız süzgeci">
                  <button type="button" onClick={() => setStars(null)} className={chipClass(stars === null)}>
                    Tüm yıldızlar
                  </button>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setStars(stars === n ? null : n)}
                      className={chipClass(stars === n)}
                    >
                      {n} ★ · {allComments.filter((c) => c.value === n).length}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={toolFilter}
                    onChange={(e) => setToolFilter(e.target.value)}
                    aria-label="Araç süzgeci"
                    className="max-w-[200px] rounded-lg border border-[var(--pv-cizgi)] bg-[var(--pv-yuzey2)] px-2 py-1.5 text-[12px] text-[var(--pv-yazi)] [color-scheme:dark]"
                  >
                    <option value="" className="bg-[var(--pv-yuzey)]">Tüm araçlar</option>
                    {commentTools.map((s) => (
                      <option key={s} value={s} className="bg-[var(--pv-yuzey)]">{toolName(s)}</option>
                    ))}
                  </select>
                  <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value as SortKey)}
                    aria-label="Sıralama"
                    className="rounded-lg border border-[var(--pv-cizgi)] bg-[var(--pv-yuzey2)] px-2 py-1.5 text-[12px] text-[var(--pv-yazi)] [color-scheme:dark]"
                  >
                    <option value="newest" className="bg-[var(--pv-yuzey)]">En yeni</option>
                    <option value="oldest" className="bg-[var(--pv-yuzey)]">En eski</option>
                    <option value="lowest" className="bg-[var(--pv-yuzey)]">En düşük puan</option>
                  </select>
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Yorumda ara…"
                    aria-label="Yorumda ara"
                    className="min-w-[140px] flex-1 rounded-lg border border-[var(--pv-cizgi)] bg-[var(--pv-yuzey2)] px-3 py-1.5 text-[12px] text-[var(--pv-yazi)] outline-none placeholder:text-[var(--pv-soluk)] focus:border-[var(--pv-ana)]"
                  />
                  {filtersActive ? (
                    <button type="button" onClick={resetFilters} className="text-[12px] text-[var(--pv-ana)] underline">
                      Süzgeçleri temizle
                    </button>
                  ) : null}
                </div>
                <p className="text-[11px] text-[var(--pv-soluk)]">
                  {visible.length} yorum gösteriliyor · toplam {data?.totals.ratings ?? 0} puan,{" "}
                  {data?.totals.comments ?? 0} yorum. Yorum sayısı {data?.totals.maxComments ?? 200}'e ulaşınca en eski
                  yorum silinir; yıldızı kalır.
                </p>
              </div>
            ) : null}
            {allComments.length > 0 && visible.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <p className="text-[13px] text-[var(--pv-yazi)]">Bu süzgece uyan yorum yok.</p>
                <button type="button" onClick={resetFilters} className="mt-2 text-[12px] text-[var(--pv-ana)] underline">
                  Süzgeçleri temizle
                </button>
              </div>
            ) : allComments.length > 0 ? (
              <div className="max-h-[560px] divide-y divide-[var(--pv-cizgi)] overflow-y-auto">
                {visible.map((c) => (
                  <div key={c.id} className="px-5 py-3.5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex min-w-0 items-center gap-2">
                        <span className="truncate text-[12px] font-semibold text-[var(--pv-yazi)]">{toolName(c.toolSlug)}</span>
                        {isNew(c, now) ? (
                          <span className="shrink-0 rounded-full bg-[var(--pv-ana-z)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--pv-ana)]">
                            yeni
                          </span>
                        ) : null}
                      </span>
                      <span className="flex shrink-0 items-center gap-2">
                        <Stars value={c.value} size={12} />
                        <span className="text-[11px] text-[var(--pv-soluk)]">{formatDate(c.createdAt)}</span>
                      </span>
                    </div>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--pv-yazi)]">{c.comment}</p>
                    <ReplyBox comment={c} accessToken={accessToken} onSent={() => void load()} />
                    <div className="mt-2">
                      <DeleteComment id={c.id} accessToken={accessToken} onDone={() => void load()} />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="px-5 py-12 text-center">
                <p className="text-[13px] text-[var(--pv-yazi)]">Henüz açıklama yazılmamış.</p>
                <p className="mt-1 text-[12px] text-[var(--pv-soluk)]">
                  Bu iyi haber — düşük puan veren olmamış ya da yazmamış.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
