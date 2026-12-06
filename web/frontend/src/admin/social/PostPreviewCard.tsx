import { useState } from "react";
import { AlertTriangle, Check, CheckCheck, ClipboardCheck, Copy, Download, ExternalLink, Eye, Ban, Loader2, Pencil, Send, Trash2, X } from "lucide-react";
import type { SocialPlatformSpec, SocialPostRow } from "../../api/admin";
import { BRANDS, PlatformBadge } from "./platformBrand";
import { PostFullPreviewModal } from "./PostFullPreviewModal";
import { PostMediaPreview } from "./PostMediaPreview";
import { downloadMedia } from "./downloadMedia";
import { PINTEREST_BOARDS, pinterestBoardName } from "./pinterestBoards";

/**
 * Bir gönderinin panel içindeki hâli: yayına gideceği biçimde önizleme.
 *
 * NEDEN ÖNİZLEME: Metin ve görsel ayrı alanlarda gidiyor. Admin'in "ne
 * paylaşılacak" sorusunu yayından önce gözüyle yanıtlayabilmesi gerekiyor —
 * özellikle görselin doğru orandan (Instagram kare, Pinterest dikey) geldiğini.
 */

type Status = SocialPostRow["status"];

const STATUS_META: Record<Status, { label: string; className: string }> = {
  DRAFT: { label: "Onay bekliyor", className: "border-[var(--pv-sari-c)] bg-[var(--pv-sari-z)] text-[var(--pv-sari)]" },
  QUEUED: { label: "Sırada", className: "border-[var(--pv-cizgi)] bg-[var(--pv-yuzey2)] text-[var(--pv-yazi)]" },
  PUBLISHING: { label: "Gönderiliyor", className: "border-[var(--pv-ana)] bg-[var(--pv-ana-z)] text-[var(--pv-ana)]" },
  PUBLISHED: { label: "Paylaşıldı", className: "border-[var(--pv-yesil)] bg-[var(--pv-yesil-z)] text-[var(--pv-yesil)]" },
  FAILED: { label: "Başarısız", className: "border-[var(--pv-kirmizi)] bg-[var(--pv-kirmizi-z)] text-[var(--pv-kirmizi)]" },
  SKIPPED: { label: "Atlandı", className: "border-[var(--pv-cizgi)] bg-[var(--pv-yuzey2)] text-[var(--pv-soluk)]" },
  MANUAL: { label: "Elle paylaş", className: "border-[var(--pv-ana)] bg-[var(--pv-ana-z)] text-[var(--pv-ana)]" },
};

const iconButton =
  "inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--pv-cizgi)] bg-[var(--pv-yuzey)] px-2.5 text-xs font-medium text-[var(--pv-yazi)] transition hover:border-slate-500 hover:text-[var(--pv-yazi)] disabled:opacity-40";

function formatWhen(value: string): string {
  return new Date(value).toLocaleString("tr-TR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Karakter doluluk çubuğu — sınıra yaklaşınca renk değiştirir. */
function CharMeter({ used, max }: { used: number; max: number }) {
  const ratio = Math.min(1, used / max);
  const tone = ratio > 1 ? "bg-rose-500" : ratio > 0.92 ? "bg-amber-400" : "bg-[var(--pv-dugme)]";
  return (
    <div className="flex items-center gap-2">
      <div className="h-1 w-20 overflow-hidden rounded-full bg-[var(--pv-yuzey2)]">
        <div className={`h-full rounded-full transition-all ${tone}`} style={{ width: `${ratio * 100}%` }} />
      </div>
      <span className={`tabular-nums text-[11px] ${used > max ? "text-[var(--pv-kirmizi)]" : "text-[var(--pv-soluk)]"}`}>
        {used}/{max}
      </span>
    </div>
  );
}

export function PostPreviewCard({
  post,
  spec,
  busyId,
  onPublish,
  onDelete,
  onExclude,
  onSaveBody,
  onMarkShared,
  onChangeBoard,
  accountLabel,
  accountReady = false,
}: {
  post: SocialPostRow;
  spec: SocialPlatformSpec | undefined;
  busyId: string | null;
  onPublish: (id: string) => void;
  onDelete: (id: string) => void;
  /** "Bir daha önerme": silmekten farklı olarak içerik kalıcı olarak sıradan çıkar. Verilmezse düğme görünmez. */
  onExclude?: (id: string) => void;
  onSaveBody: (id: string, body: string) => void;
  /** Bu ağın hesabı bağlı ve açık mı? Öyleyse “Elle paylaş” kaydı da panelden doğrudan yayınlanabilir. */
  accountReady?: boolean;
  /** Elle paylaşılan gönderiyi "paylaşıldı" saymak için (yalnızca MANUAL). */
  onMarkShared?: (id: string) => void;
  /** Pinterest gönderisinin panosunu elle değiştirir (neden "elle seçim" olur). */
  onChangeBoard?: (id: string, boardKey: string) => void;
  /** Tam önizlemede başlık satırında gösterilen hesap adı. */
  accountLabel?: string | null;
}) {
  const [draft, setDraft] = useState(post.body);
  const [editing, setEditing] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [copied, setCopied] = useState(false);

  /**
   * Elle paylaşım için metni panoya alır.
   *
   * NEDEN: Henüz bağlanmamış ağlara (ya da bağlantı sorunu olan bir ağa)
   * gönderiyi elle atmak gerekebiliyor. Metni kart içinden seçmek, etiketleri
   * ve satır sonlarını bozmadan kopyalamayı zorlaştırıyor.
   */
  async function copyBody() {
    try {
      await navigator.clipboard.writeText(post.body);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Pano izni yoksa sessiz kal: metin zaten ekranda seçilebilir durumda.
    }
  }
  /**
   * İndirilen görselin adı: "instagram-pdf-birlestirme.jpg" gibi. Aynı yazının
   * beş ağdaki kesimi aynı klasöre inince, adı olmayan dosyalar birbirine
   * karışıyordu.
   */
  function imageFileName(): string {
    const slug = post.title
      .toLocaleLowerCase("tr")
      .replace(/[^a-z0-9ğüşıöç]+/gi, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48);
    const ext = (post.imageUrl?.split("?")[0]?.split(".").pop() ?? "jpg").slice(0, 4);
    return `${post.platform.toLowerCase()}-${slug || "gonderi"}.${ext}`;
  }

  const brand = BRANDS[post.platform];
  const status = STATUS_META[post.status];
  const manual = post.status === "MANUAL";
  const editable = post.status === "DRAFT" || post.status === "QUEUED" || post.status === "FAILED" || manual;
  const maxChars = spec?.maxChars ?? 2000;
  const busy = busyId === post.id;
  // Reels gönderisinde "görsel" adresi aslında videodur (sunucu uzantıdan tanır).
  const isVideo = /\.mp4(\?|$)/i.test(post.imageUrl ?? "");

  return (
    <article
      className="group relative overflow-hidden rounded-2xl border border-[var(--pv-cizgi)] bg-[var(--pv-yuzey)] transition hover:border-[var(--pv-cizgi)]"
      style={{ boxShadow: "0 1px 0 0 rgba(255,255,255,0.03) inset" }}
    >
      {/* Platform rengi: kartın sol kenarında ince bir şerit. */}
      <span aria-hidden className="absolute inset-y-0 left-0 w-1" style={{ background: brand.background }} />

      <div className="flex flex-wrap items-center gap-3 border-b border-[var(--pv-cizgi)] px-4 py-3 pl-5">
        <PlatformBadge platform={post.platform} size={34} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-[var(--pv-yazi)]">{brand.label}</p>
          <p className="truncate text-[11px] text-[var(--pv-soluk)]">{post.title}</p>
        </div>
        <span className={`rounded-lg border px-2 py-0.5 text-[11px] font-medium ${status.className}`}>
          {post.status === "PUBLISHING" ? (
            <span className="inline-flex items-center gap-1">
              <Loader2 className="h-3 w-3 animate-spin" />
              {status.label}
            </span>
          ) : (
            status.label
          )}
        </span>
      </div>

      <div className="flex gap-4 px-4 py-4 pl-5">
        <div className="min-w-0 flex-1">
          {editing ? (
            <div className="space-y-2">
              <textarea
                autoFocus
                className="min-h-[150px] w-full resize-y rounded-xl border border-[var(--pv-ana)] bg-[var(--pv-yuzey)] px-3.5 py-3 text-sm leading-relaxed text-[var(--pv-yazi)] outline-none ring-2 ring-cyan-500/15"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
              />
              <div className="flex items-center justify-between gap-2">
                <CharMeter used={draft.length} max={maxChars} />
                <div className="flex gap-2">
                  <button type="button" className={iconButton} onClick={() => { setDraft(post.body); setEditing(false); }}>
                    <X className="h-3.5 w-3.5" />
                    Vazgeç
                  </button>
                  <button
                    type="button"
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--pv-dugme)] px-3 text-xs font-semibold text-white transition hover:bg-[var(--pv-dugme)] disabled:opacity-40"
                    disabled={busy || !draft.trim()}
                    onClick={() => { onSaveBody(post.id, draft); setEditing(false); }}
                  >
                    <Check className="h-3.5 w-3.5" />
                    Kaydet
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--pv-yazi)]">{post.body}</p>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                <CharMeter used={post.body.length} max={maxChars} />
                <span className="text-[11px] text-[var(--pv-soluk)]">
                  {post.publishedAt
                    ? `Paylaşıldı · ${formatWhen(post.publishedAt)}`
                    : `Planlandı · ${formatWhen(post.scheduledAt)}`}
                </span>
                {post.attempts > 1 ? (
                  <span className="text-[11px] text-[var(--pv-soluk)]">{post.attempts}. deneme</span>
                ) : null}
              </div>
            </>
          )}
        </div>

        {/* Medyanın GERÇEK önizlemesi: kaydırmalı gönderide tüm slaytlar, Reels'te video.
            Tıklayınca platformdaki düzeniyle tam önizleme açılır. */}
        <PostMediaPreview post={post} onOpen={() => setZoomed(true)} />
      </div>

      {post.platform === "PINTEREST" && post.boardKey ? (
        <div className="mx-4 mb-3 flex flex-wrap items-center gap-2 rounded-lg border border-[var(--pv-cizgi)] bg-[var(--pv-yuzey)] px-3 py-2 text-[11px] text-[var(--pv-yazi)]">
          <span>
            Pano: <strong className="text-[var(--pv-yazi)]">{pinterestBoardName(post.boardKey)}</strong>
            {post.boardReason ? <span className="text-[var(--pv-soluk)]"> · neden: {post.boardReason}</span> : null}
          </span>
          {onChangeBoard && post.status !== "PUBLISHED" && post.status !== "PUBLISHING" ? (
            <select
              className="ml-auto rounded-lg border border-[var(--pv-cizgi)] bg-[var(--pv-yuzey)] px-2 py-1 text-[11px] text-[var(--pv-yazi)]"
              value={post.boardKey}
              disabled={busy}
              onChange={(e) => onChangeBoard(post.id, e.target.value)}
              aria-label="Pano değiştir"
            >
              {PINTEREST_BOARDS.map((b) => (
                <option key={b.key} value={b.key}>
                  {b.name}
                </option>
              ))}
            </select>
          ) : null}
        </div>
      ) : null}

      {post.lastError ? (
        <p className="mx-4 mb-3 flex items-start gap-1.5 rounded-lg border border-[var(--pv-kirmizi)] bg-[var(--pv-kirmizi-z)] px-3 py-2 text-[11px] leading-relaxed text-[var(--pv-kirmizi)]">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{post.lastError}</span>
        </p>
      ) : null}

      {!editing ? (
        <div className="flex flex-wrap items-center gap-2 border-t border-[var(--pv-cizgi)] px-4 py-2.5 pl-5">
          {/* Kopyalama ve indirme HER durumda açık: paylaşılmış bir gönderinin
              metnini/görselini başka bir ağa elle taşımak en sık yapılan iş. */}
          <button type="button" className={iconButton} onClick={() => void copyBody()}>
            {copied ? (
              <ClipboardCheck className="h-3.5 w-3.5 text-[var(--pv-yesil)]" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copied ? "Kopyalandı" : "Metni kopyala"}
          </button>
          <button type="button" className={iconButton} onClick={() => setZoomed(true)}>
            <Eye className="h-3.5 w-3.5" />
            Tam önizleme
          </button>
          {post.imageUrl ? (
            <button
              type="button"
              className={iconButton}
              onClick={() => void downloadMedia(post.imageUrl!, imageFileName())}
            >
              <Download className="h-3.5 w-3.5" />
              {isVideo ? "Videoyu indir" : "Görseli indir"}
            </button>
          ) : null}

          {manual ? (
            <>
              {accountReady ? (
                <button
                  type="button"
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-cyan-600/90 px-3 text-xs font-semibold text-white transition hover:bg-[var(--pv-dugme)] disabled:opacity-40"
                  disabled={busy}
                  onClick={() => onPublish(post.id)}
                >
                  {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                  Şimdi paylaş
                </button>
              ) : null}
              <button type="button" className={iconButton} disabled={busy} onClick={() => setEditing(true)}>
                <Pencil className="h-3.5 w-3.5" />
                Metni düzenle
              </button>
              {onMarkShared ? (
                <button
                  type="button"
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--pv-yesil)] bg-[var(--pv-yesil-z)] px-3 text-xs font-semibold text-[var(--pv-yesil)] transition hover:bg-[var(--pv-yesil-z)] disabled:opacity-40"
                  disabled={busy}
                  onClick={() => onMarkShared(post.id)}
                >
                  {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCheck className="h-3.5 w-3.5" />}
                  Paylaştım
                </button>
              ) : null}
            </>
          ) : editable ? (
            <>
              <button
                type="button"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-cyan-600/90 px-3 text-xs font-semibold text-white transition hover:bg-[var(--pv-dugme)] disabled:opacity-40"
                disabled={busy}
                onClick={() => onPublish(post.id)}
              >
                {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                Şimdi paylaş
              </button>
              <button type="button" className={iconButton} disabled={busy} onClick={() => setEditing(true)}>
                <Pencil className="h-3.5 w-3.5" />
                Metni düzenle
              </button>
            </>
          ) : post.externalUrl ? (
            <a className={iconButton} href={post.externalUrl} target="_blank" rel="noreferrer">
              <ExternalLink className="h-3.5 w-3.5" />
              Gönderiyi aç
            </a>
          ) : null}

          {editable && onExclude ? (
            <button
              type="button"
              className={`${iconButton} ml-auto text-[var(--pv-sari)] hover:border-[var(--pv-sari)] hover:text-[var(--pv-sari)]`}
              disabled={busy}
              title="Silinen gönderi bir sonraki turda yeniden önerilebilir. Bu düğme içeriği listeden kalıcı çıkarır; geri alma yolu “Bir daha önerilmeyenler” bölümünde."
              onClick={() => {
                if (
                  window.confirm(
                    `“${post.title}” bir daha önerilmesin mi?

Bu içeriğin bekleyen tüm gönderileri silinir ve otomasyon onu bir daha seçmez. Yayınlanmış gönderilere dokunulmaz. Fikrini değiştirirsen “Bir daha önerilmeyenler” bölümünden geri alabilirsin.`,
                  )
                ) {
                  onExclude(post.id);
                }
              }}
            >
              <Ban className="h-3.5 w-3.5" />
              Bir daha önerme
            </button>
          ) : null}
          {editable ? (
            <button
              type="button"
              className={`${iconButton} ${onExclude ? "" : "ml-auto "}text-[var(--pv-kirmizi)] hover:border-[var(--pv-kirmizi)] hover:text-[var(--pv-kirmizi)]`}
              disabled={busy}
              title={onExclude ? "Yalnız bu gönderiyi siler; aynı içerik sonraki turda yeniden önerilebilir." : undefined}
              onClick={() => onDelete(post.id)}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Sil
            </button>
          ) : (
            <span className="ml-auto text-[11px] text-[var(--pv-soluk)]">Yayınlanmış gönderi düzenlenemez.</span>
          )}
        </div>
      ) : null}

      {zoomed ? (
        <PostFullPreviewModal post={post} accountLabel={accountLabel} onClose={() => setZoomed(false)} />
      ) : null}
    </article>
  );
}
