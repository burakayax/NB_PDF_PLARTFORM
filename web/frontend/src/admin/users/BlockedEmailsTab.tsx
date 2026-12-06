import { useCallback, useEffect, useState } from "react";
import { deleteAdminBlockedEmail, fetchAdminBlockedEmails, postAdminBlockedEmail, type BlockedEmailRow } from "../../api/admin";
import { ConfirmDialog } from "../payments/ConfirmDialog";
import { EmptyBox, ErrorBox, InfoHint, PvBtn, PvCard, PvInput, SkeletonRows } from "../shell/ui";

/** Engellenenler: bu e-posta adresleriyle yeni hesap açılamaz (eski "Kara liste"). */
export function BlockedEmailsTab({ accessToken }: { accessToken: string }) {
  const [rows, setRows] = useState<BlockedEmailRow[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);

  const load = useCallback(async () => {
    setErr(null);
    try {
      setRows(await fetchAdminBlockedEmails(accessToken));
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Liste yüklenemedi.");
    }
  }, [accessToken]);

  useEffect(() => {
    void load();
  }, [load]);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setBusy(true);
    setErr(null);
    try {
      await postAdminBlockedEmail(accessToken, { email: email.trim(), reason: reason.trim() || undefined });
      setEmail("");
      setReason("");
      await load();
    } catch (er) {
      setErr(er instanceof Error ? er.message : "Engel eklenemedi.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <InfoHint title="Engellenenler">
        <p>Listedeki e-posta adresleriyle yeni hesap açılamaz. Engeli kaldırınca adres yeniden kayıt olabilir.</p>
      </InfoHint>

      <PvCard className="p-4">
        <form onSubmit={(e) => void add(e)} className="flex flex-wrap items-end gap-3">
          <label className="min-w-[220px] flex-1">
            <span className="mb-1 block text-xs font-semibold text-[var(--pv-soluk)]">E-posta</span>
            <PvInput type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ornek@mail.com" />
          </label>
          <label className="min-w-[200px] flex-1">
            <span className="mb-1 block text-xs font-semibold text-[var(--pv-soluk)]">Not (isteğe bağlı)</span>
            <PvInput value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Neden engellendi?" />
          </label>
          <PvBtn type="submit" tone="primary" disabled={busy}>Engelle</PvBtn>
        </form>
      </PvCard>

      {err ? <ErrorBox title="İşlem yapılamadı" text={err} onRetry={() => void load()} /> : null}

      <PvCard className="overflow-hidden">
        {rows === null && !err ? <SkeletonRows /> : null}
        {rows && rows.length === 0 ? <EmptyBox title="Engellenen adres yok" text="Engellediğiniz e-posta adresleri burada görünür." /> : null}
        {rows?.map((b) => (
          <div key={b.email} className="flex flex-wrap items-center gap-3 border-b border-[var(--pv-cizgi)] px-4 py-3 last:border-0">
            <div className="min-w-0 flex-1 basis-[200px]">
              <p className="break-all text-sm font-semibold text-[var(--pv-yazi)]">{b.email}</p>
              <p className="text-xs text-[var(--pv-soluk)]">
                {new Date(b.createdAt).toLocaleDateString("tr-TR", { day: "2-digit", month: "short", year: "numeric" })}
                {b.reason ? ` · ${b.reason}` : ""}
              </p>
            </div>
            <PvBtn tone="danger" className="!h-9" onClick={() => setRemoving(b.email)}>Engeli kaldır</PvBtn>
          </div>
        ))}
      </PvCard>

      {removing ? (
        <ConfirmDialog
          tone="warning"
          title="Engeli kaldır"
          subtitle={removing}
          confirmLabel="Kaldır"
          onCancel={() => setRemoving(null)}
          onConfirm={() => {
            const target = removing;
            setRemoving(null);
            void deleteAdminBlockedEmail(accessToken, target).then(load).catch((e: unknown) => setErr(e instanceof Error ? e.message : "Kaldırılamadı."));
          }}
        />
      ) : null}
    </div>
  );
}
