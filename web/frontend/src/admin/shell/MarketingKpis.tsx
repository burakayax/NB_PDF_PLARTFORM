import { useEffect, useState } from "react";
import { fetchAdminMarketingStats, type AdminMarketingStats } from "../../api/admin";
import { compactNumber } from "./delta";
import { PvKpi } from "./ui";

/** Pazarlama ekranının üst kutuları: e-posta izni, listeden ayrılan, kupon. */
export function MarketingKpis({ accessToken }: { accessToken: string }) {
  const [s, setS] = useState<AdminMarketingStats | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let dead = false;
    fetchAdminMarketingStats(accessToken)
      .then((r) => !dead && setS(r))
      .catch(() => !dead && setFailed(true));
    return () => {
      dead = true;
    };
  }, [accessToken]);
  const pct = s && s.members > 0 ? Math.round((s.consented / s.members) * 100) : 0;
  const dash = failed ? "—" : "…";
  return (
    <div className="mb-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
      <PvKpi label="E-posta izni veren" value={s ? compactNumber(s.consented) : dash} sub={s ? `kayıtlı üyelerin %${pct}'i` : "yükleniyor"} />
      <PvKpi label="Listeden ayrılan" value={s ? compactNumber(s.unsubscribed30d) : dash} sub="son 30 gün" />
      <PvKpi label="Kupon kullanımı" value={s ? compactNumber(s.couponUses30d) : dash} sub="son 30 gün" />
      <PvKpi label="Geçerli kupon" value={s ? compactNumber(s.activeCoupons) : dash} sub="süresi dolmamış, açık" />
    </div>
  );
}
