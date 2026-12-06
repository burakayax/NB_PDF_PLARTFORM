import { useState } from "react";
import { AlertTriangle, Check, ChevronDown, Eye, EyeOff, KeyRound, Loader2, Pause, Play, PlugZap, Unplug } from "lucide-react";
import type { SocialAccountRow, SocialPlatformId, SocialPlatformSpec } from "../../api/admin";
import { BRANDS, PlatformBadge } from "./platformBrand";

/**
 * Tek bir platformun bağlantı kartı.
 *
 * Anahtarlar sunucudan GERİ GELMEZ; alanlar bu yüzden boş açılır. Kayıtlı bir
 * alanın yer tutucusunda "kayıtlı" yazar ve boş bırakılırsa mevcut değer
 * korunur — yalnızca süresi dolan tek bir anahtarı yenilemek için diğerlerini
 * yeniden yazmak gerekmez.
 */

const ghostButton =
  "inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--pv-cizgi)] bg-[var(--pv-yuzey)] px-3 text-xs font-medium text-[var(--pv-yazi)] transition hover:border-slate-500 hover:text-[var(--pv-yazi)] disabled:opacity-40";

type Props = {
  spec: SocialPlatformSpec;
  account: SocialAccountRow | undefined;
  busy: boolean;
  onSave: (platform: SocialPlatformId, secrets: Record<string, string>, enabled: boolean) => void;
  onDisconnect: (platform: SocialPlatformId) => void;
  onTest: (platform: SocialPlatformId) => void;
  /** Son sınamanın sonucu — kart yeniden çizilse de kaybolmasın diye dışarıda tutulur. */
  testResult?: { ok: boolean; message: string };
  /** Yalnız TikTok: OAuth ile bağlanma (geri dönüş adresi + "TikTok ile bağlan" düğmesi). */
  oauth?: {
    redirectUri: string;
    onConnect: () => void;
    /** Ağ adı ("TikTok" / "Pinterest"). */
    provider: string;
    /** Geliştirici sayfasında adresin yazılacağı yer. */
    redirectHint: string;
    /** Elle girilen iki alanın anahtarları (düğme bunlar kayıtlıyken açılır) ve adları. */
    requiredKeys: [string, string];
    requiredLabels: string;
    /** Bağlantıyla otomatik dolan alanlar (kutu olarak gösterilmez). */
    hiddenFields?: string[];
  };
};

export function AccountConnectCard({ spec, account, busy, onSave, onDisconnect, onTest, testResult, oauth }: Props) {
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [visible, setVisible] = useState<Record<string, boolean>>({});
  const [open, setOpen] = useState(false);

  const brand = BRANDS[spec.platform];
  const connected = account?.connected ?? false;
  const live = connected && (account?.enabled ?? false);
  const filled = account?.filledFields.length ?? 0;
  const total = spec.fields.length;
  const hasInput = Object.values(draft).some((v) => v.trim());

  const state = live
    ? { label: "Yayında", className: "border-[var(--pv-yesil)] bg-[var(--pv-yesil-z)] text-[var(--pv-yesil)]" }
    : connected
      ? { label: "Duraklatıldı", className: "border-[var(--pv-sari-c)] bg-[var(--pv-sari-z)] text-[var(--pv-sari)]" }
      : { label: "Bağlı değil", className: "border-[var(--pv-cizgi)] bg-[var(--pv-yuzey2)] text-[var(--pv-soluk)]" };

  return (
    <article
      className="overflow-hidden rounded-2xl border bg-[var(--pv-yuzey)] transition"
      style={{ borderColor: live ? brand.accent : "rgba(51,65,85,0.5)" }}
    >
      <div className="flex flex-wrap items-center gap-3 p-4">
        <PlatformBadge platform={spec.platform} size={42} muted={!connected} />

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h4 className="truncate text-sm font-semibold text-[var(--pv-yazi)]">{brand.label}</h4>
            <span className={`rounded-md border px-1.5 py-0.5 text-[10px] font-medium ${state.className}`}>
              {state.label}
            </span>
          </div>
          <p className="mt-0.5 truncate text-[11px] text-[var(--pv-soluk)]">
            {connected
              ? `${total} anahtar kayıtlı · ${spec.imageRequired ? "görsel zorunlu" : "görsel isteğe bağlı"}`
              : `${filled}/${total} anahtar girildi · ${brand.where}`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {connected ? (
            <button
              type="button"
              className={ghostButton}
              disabled={busy}
              onClick={() => onSave(spec.platform, {}, !(account?.enabled ?? false))}
              title={account?.enabled ? "Bu hesapta paylaşımı durdur" : "Paylaşıma devam et"}
            >
              {account?.enabled ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {account?.enabled ? "Duraklat" : "Devam et"}
            </button>
          ) : null}
          <button
            type="button"
            className={ghostButton}
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
          >
            <KeyRound className="h-3.5 w-3.5" />
            {connected ? "Anahtarlar" : "Bağla"}
            <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`} />
          </button>
        </div>
      </div>

      {account?.lastError ? (
        <p className="mx-4 mb-4 flex items-start gap-1.5 rounded-lg border border-[var(--pv-kirmizi)] bg-[var(--pv-kirmizi-z)] px-3 py-2 text-[11px] leading-relaxed text-[var(--pv-kirmizi)]">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{account.lastError}</span>
        </p>
      ) : null}

      {open ? (
        <div className="space-y-3 border-t border-[var(--pv-cizgi)] bg-[var(--pv-yuzey)] p-4">
          {spec.fields.filter((f) => !oauth?.hiddenFields?.includes(f.key)).map((field) => {
            const saved = account?.filledFields.includes(field.key) ?? false;
            const show = visible[field.key] ?? false;
            return (
              <label key={field.key} className="block">
                <span className="flex items-center gap-2 text-xs font-medium text-[var(--pv-yazi)]">
                  {field.label}
                  {saved ? (
                    <span className="inline-flex items-center gap-0.5 rounded bg-[var(--pv-yesil-z)] px-1.5 py-px text-[10px] text-[var(--pv-yesil)]">
                      <Check className="h-2.5 w-2.5" />
                      kayıtlı
                    </span>
                  ) : null}
                </span>
                <span className="mt-0.5 block text-[11px] text-[var(--pv-soluk)]">{field.help}</span>
                <span className="relative mt-1.5 block">
                  <input
                    className="w-full rounded-xl border border-[var(--pv-cizgi)] bg-[var(--pv-yuzey)] px-3.5 py-2.5 pr-10 font-mono text-xs text-[var(--pv-yazi)] outline-none transition placeholder:font-sans placeholder:text-[var(--pv-soluk)] focus:border-[var(--pv-ana)] focus:ring-2 focus:ring-cyan-500/15"
                    type={show ? "text" : "password"}
                    autoComplete="off"
                    spellCheck={false}
                    placeholder={saved ? "Değiştirmek için yeni değeri yapıştır" : "Yapıştır"}
                    value={draft[field.key] ?? ""}
                    onChange={(e) => setDraft((d) => ({ ...d, [field.key]: e.target.value }))}
                  />
                  <button
                    type="button"
                    className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-1.5 text-[var(--pv-soluk)] transition hover:text-[var(--pv-yazi)]"
                    onClick={() => setVisible((v) => ({ ...v, [field.key]: !show }))}
                    aria-label={show ? "Gizle" : "Göster"}
                  >
                    {show ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </span>
              </label>
            );
          })}

          {oauth ? (
            <div className="space-y-2 rounded-xl border border-[var(--pv-cizgi)] bg-[var(--pv-yuzey)] p-3 text-[11px] leading-relaxed text-[var(--pv-yazi)]">
              <p>
                <strong className="text-[var(--pv-yazi)]">1.</strong> {oauth.redirectHint} şu adresi aynen yaz:
              </p>
              <code className="block break-all rounded-lg bg-[var(--pv-yuzey)] px-2.5 py-2 font-mono text-[11px] text-[var(--pv-ana)] select-all">
                {oauth.redirectUri}
              </code>
              <p>
                <strong className="text-[var(--pv-yazi)]">2.</strong> Yukarıya {oauth.requiredLabels} değerlerini yazıp
                kaydet. <strong className="text-[var(--pv-yazi)]">3.</strong> Sonra aşağıdaki düğmeyle {oauth.provider} hesabına izin ver
                (anahtarlar otomatik kaydedilir).
              </p>
              <button
                type="button"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-rose-600 px-4 text-xs font-semibold text-white transition hover:bg-rose-500 disabled:opacity-40"
                disabled={
                  busy ||
                  !(account?.filledFields.includes(oauth.requiredKeys[0]) && account?.filledFields.includes(oauth.requiredKeys[1]))
                }
                onClick={oauth.onConnect}
              >
                <PlugZap className="h-3.5 w-3.5" />
                {oauth.provider} ile bağlan
              </button>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--pv-dugme)] px-4 text-xs font-semibold text-white transition hover:bg-[var(--pv-dugme)] disabled:opacity-40"
              disabled={busy || !hasInput}
              onClick={() => {
                onSave(spec.platform, draft, account?.enabled ?? true);
                setDraft({});
                setVisible({});
                setOpen(false);
              }}
            >
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
              Kaydet
            </button>
            <button
              type="button"
              className={ghostButton}
              onClick={() => { setDraft({}); setVisible({}); setOpen(false); }}
            >
              Vazgeç
            </button>
            {connected ? (
              <>
                <button
                  type="button"
                  className={ghostButton}
                  disabled={busy}
                  onClick={() => onTest(spec.platform)}
                >
                  {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <PlugZap className="h-3.5 w-3.5" />}
                  Bağlantıyı sına
                </button>
                <button
                  type="button"
                  className={`${ghostButton} ml-auto text-[var(--pv-kirmizi)] hover:border-[var(--pv-kirmizi)] hover:text-[var(--pv-kirmizi)]`}
                  disabled={busy}
                  onClick={() => onDisconnect(spec.platform)}
                >
                  <Unplug className="h-3.5 w-3.5" />
                  Bağlantıyı kaldır
                </button>
              </>
            ) : null}
          </div>

          {testResult ? (
            <p
              className={`mt-3 rounded-lg border px-3 py-2 text-xs leading-relaxed ${
                testResult.ok
                  ? "border-[var(--pv-yesil)] bg-[var(--pv-yesil-z)] text-[var(--pv-yesil)]"
                  : "border-[var(--pv-kirmizi)] bg-[var(--pv-kirmizi-z)] text-[var(--pv-kirmizi)]"
              }`}
            >
              {testResult.message}
              {testResult.ok ? (
                <span className="mt-1 block text-[var(--pv-yesil)]">
                  Bu, anahtarların geçerli olduğunu gösterir. Paylaşım yetkisinin kesin kanıtı
                  gerçek bir gönderidir — bir taslağı “Şimdi paylaş” ile deneyebilirsin.
                </span>
              ) : null}
            </p>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}
