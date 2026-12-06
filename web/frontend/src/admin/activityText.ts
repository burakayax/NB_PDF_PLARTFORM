/**
 * İşlem günlüğü: teknik işlem anahtarını ("user.grant_credits", "plans.override") sade Türkçeye çevirir.
 * Bilinmeyen kelimeler olduğu gibi bırakılır; hiçbir kayıt gizlenmez.
 */
const WORDS: Record<string, string> = {
  create: "oluşturuldu", created: "oluşturuldu", add: "eklendi", update: "güncellendi", updated: "güncellendi", patch: "güncellendi", put: "güncellendi",
  delete: "silindi", deleted: "silindi", remove: "kaldırıldı", reset: "sıfırlandı", grant: "verildi", revoke: "geri alındı", block: "engellendi", unblock: "engeli kaldırıldı",
  refund: "iade edildi", override: "değiştirildi", save: "kaydedildi", publish: "yayınlandı", send: "gönderildi", restore: "geri yüklendi", extend: "uzatıldı", stop: "durduruldu",
  user: "Kullanıcı", users: "Kullanıcılar", plan: "Paket", plans: "Paketler", payment: "Ödeme", prices: "fiyatlar", price: "fiyat", coupon: "Kupon", settings: "Ayarlar", setting: "Ayar",
  credits: "kredi", credit: "kredi", email: "E-posta", emails: "E-postalar", campaign: "Kampanya", marketing: "Pazarlama", demo: "Demo hesabı", media: "Görsel", cms: "Ana sayfa yazısı",
  tool: "Araç", tools: "Araçlar", invoice: "Fatura", maintenance: "Bakım modu", flags: "Özellik anahtarları", role: "Rol", session: "Oturum", sessions: "Oturumlar", limit: "limit", limits: "limitler",
  retention: "Veri saklama", data: "veri", social: "Sosyal medya", rating: "Puan", ratings: "Puanlar", blocked: "Engelli", mode: "modu",
};

export function describeAction(action: string): string {
  const parts = action.split(/[._:\-\s/]+/).filter(Boolean);
  if (parts.length === 0) return action;
  const mapped = parts.map((p) => WORDS[p.toLowerCase()] ?? p);
  const first = mapped[0]!;
  const text = mapped.join(" ");
  return text.charAt(0).toLocaleUpperCase("tr") + text.slice(1) || first;
}
