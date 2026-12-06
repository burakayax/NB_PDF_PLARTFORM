/**
 * YEREL ÖNİZLEME İÇİN SAHTE VERİ (yönetim paneli dolu hali).
 * Yalnız ADI "onizleme" içeren yerel SQLite dosyasına yazar; üretim/başka veritabanında çalışmayı reddeder.
 *
 *   cd web/api
 *   DATABASE_URL=file:./onizleme.db npx prisma db push
 *   DATABASE_URL=file:./onizleme.db npx tsx scripts/onizleme-sahte-veri.ts
 */
import "../src/config/env.js";
import { createPrismaClient } from "../src/lib/prisma-client-factory.js";
import { hashPassword } from "../src/lib/password.js";

const url = process.env.DATABASE_URL ?? "";
if (!/^file:.*onizleme/i.test(url)) {
  console.error("Reddedildi: DATABASE_URL yerel 'onizleme' SQLite dosyası değil.");
  process.exit(1);
}

const prisma = createPrismaClient();
const pass = await hashPassword("OnizlemeSifre123!");
const DAY = 86_400_000;
const now = Date.now();
const ago = (d: number, h = 0) => new Date(now - d * DAY - h * 3_600_000);

const first = ["Ayşe", "Mehmet", "Zeynep", "Can", "Elif", "Deniz", "Burak", "Selin", "Ömer Faruk", "Gökçe", "Şükrü", "Ç. İpek"];
const last = ["Örnek", "Yılmaz", "Kaya", "Demir", "Çelik", "Şahin", "Öztürk-Karaçoban", "Aydın"];
const plans = ["FREE", "FREE", "FREE", "STARTER", "PLUS", "PRO", "BUSINESS"] as const;
const cities: [string, string][] = [["Konya", "TR"], ["İzmir", "TR"], ["Ankara", "TR"], ["Berlin", "DE"], ["İstanbul", "TR"]];

const admin = await prisma.user.upsert({
  where: { email: "yonetici@ornek.test" },
  update: {},
  create: { email: "yonetici@ornek.test", name: "Yönetici Örnek", role: "ADMIN", isVerified: true, passwordHash: pass, plan: "BUSINESS" },
});
void admin;

const users = [];
for (let i = 0; i < 58; i++) {
  const fn = first[i % first.length];
  const ln = last[(i * 3) % last.length];
  const long = i === 7;
  const email = long ? "cok.uzun.bir.eposta.adresi.denemesi.icin.yazilmis.kisi@cok-uzun-bir-alan-adi-ornek-kurum.example.test" : `deneme.${i}@ornek.test`;
  const [city, country] = cities[i % cities.length];
  const u = await prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      email, firstName: fn, lastName: ln, name: long ? "Çok Uzun İsimli Kişi Adı Soyadı Deneme Amaçlı" : `${fn} ${ln}`,
      isVerified: i % 6 !== 0, passwordHash: pass, plan: plans[i % plans.length], city, country, createdAt: ago(i % 45, i),
      marketingConsent: i % 3 === 0,
    },
  });
  users.push(u);
}

// Organizasyon + işlem günlüğü (en çok kullanılan araçlar, büyük sayı)
const tools = ["compress", "merge", "pdf-to-word", "ocr", "split", "rotate"];
for (const u of users.slice(0, 12)) {
  const slug = `onizleme-${u.id.slice(-8)}`;
  const org = await prisma.organization.upsert({ where: { slug }, update: {}, create: { name: `${u.name ?? "Kişi"} Ekibi`, slug } });
  const rows = Array.from({ length: 40 }, (_, k) => ({ userId: u.id, organizationId: org.id, toolType: tools[(k + u.email.length) % tools.length]!, createdAt: ago(k % 20, k) }));
  await prisma.operationLog.createMany({ data: rows });
}

// Ödemeler: tamamlanan, iade, bekleyen, başarısız, süresi dolan; faturalı/faturasız
const statuses = ["completed", "completed", "completed", "refunded", "pending", "failed", "expired"];
const invStatus = ["issued", "scheduled", "scheduled", "skipped_refunded", null, null, null];
const kinds = [{ plan: "PRO" }, { plan: "PLUS" }, { plan: "STARTER" }, { plan: "BUSINESS" }, { plan: "PRO", bonusAiCredits: 100 }, { plan: "PRO", cvPassHours: 24 }];
let n = 0;
for (let i = 0; i < 44; i++) {
  const u = users[(i * 5) % users.length]!;
  const st = statuses[i % statuses.length]!;
  const k = kinds[i % kinds.length]!;
  const price = i === 3 ? "1250000.00" : i === 4 ? "0.99" : String([149, 199, 399, 599, 999, 2999][i % 6]);
  await prisma.paymentCheckout.create({
    data: {
      conversationId: `onizleme-${now}-${n++}`, userId: u.id, plan: k.plan as "PRO", billingCycle: i % 4 === 0 ? "YEARLY" : "MONTHLY",
      status: st, priceTry: price, bonusAiCredits: (k as { bonusAiCredits?: number }).bonusAiCredits ?? null, cvPassHours: (k as { cvPassHours?: number }).cvPassHours ?? null,
      discountPercent: i % 7 === 0 ? 20 : null, createdAt: ago(i % 30, i % 20), completedAt: st === "completed" || st === "refunded" ? ago(i % 30, i % 20) : null,
      refundedAt: st === "refunded" ? ago((i % 30) - 1 < 0 ? 0 : (i % 30) - 1) : null, refundReason: st === "refunded" ? "Müşteri talebi" : null,
      kdvRate: 20, kdvAmount: (Number(price) / 6).toFixed(2), netAmount: (Number(price) * 5 / 6).toFixed(2), customerCountry: "TR",
      invoiceStatus: st === "completed" || st === "refunded" ? invStatus[i % invStatus.length] ?? "scheduled" : null, cardCountry: i % 9 === 0 ? "DE" : "TR",
      invoiceDueAt: ago(-2),
    },
  });
}

// Kuponlar
const coupons = [["HOSGELDIN20", 20, 100, 41], ["YAZ50", 50, 20, 20], ["DOLU100", 10, 5, 5], ["SURESI-DOLMUS", 15, null, 2]] as const;
for (const [code, pct, total, uses] of coupons) {
  const c = await prisma.coupon.upsert({ where: { code }, update: {}, create: { code, discountPercent: pct, usageLimitTotal: total, expiresAt: code === "SURESI-DOLMUS" ? ago(10) : ago(-30) } });
  for (let k = 0; k < Math.min(uses, users.length); k++) await prisma.couponUse.create({ data: { userId: users[k]!.id, couponId: c.id, createdAt: ago(k % 20) } });
}

// Yorumlar
for (let i = 0; i < 14; i++) {
  await prisma.toolRating.create({
    data: {
      toolSlug: tools[i % tools.length]!, value: (i % 5) + 1, voterHash: `onizleme-h-${i}`, createdAt: ago(i),
      comment: i % 3 === 0 ? "Çıktı beklediğimden bozuk geldi; ilk sayfadaki tablo kaymış ve renkler değişmiş, çok uzun bir yorum örneği: " + "ayrıntı ".repeat(20) : i % 2 === 0 ? "Güzel araç, teşekkürler." : null,
      userId: i % 2 === 0 ? users[i]!.id : null, contactEmail: i % 3 === 0 ? `geri.${i}@ornek.test` : null,
      repliedAt: i === 6 ? ago(1) : null, replyText: i === 6 ? "Geri bildiriminiz için teşekkürler." : null,
    },
  });
}

// Engellenenler
for (const e of ["spam.hesap@ornek.test", "kotu.niyet@ornek.test", "x".repeat(40) + "@cok-uzun-adres.example.test"]) await prisma.blockedEmail.upsert({ where: { email: e }, update: {}, create: { email: e, reason: e.startsWith("spam") ? "Toplu sahte kayıt" : null } });

// Ziyaretçiler: sayfa görüntüleme + yolculuk olayları
const refs = [["google", "organic"], ["instagram", "social"], ["youtube", "social"], [null, null], ["blog.ornek.test", "referral"]] as const;
const steps = ["view_pricing", "select_plan", "add_payment_info", "purchase", "checkout_abandoned", "quota_wall_hit", "sign_up_completed"];
for (let s = 0; s < 220; s++) {
  const [src, med] = refs[s % refs.length]!;
  const sid = `onizleme-ses-${s}`;
  const uid = s % 5 === 0 ? users[s % users.length]!.id : null;
  const t = ago(s % 30, s % 23);
  await prisma.pageView.create({ data: { view: "landing", path: s % 3 === 0 ? "/tools/compress" : "/", sessionId: sid, referrer: src, utmSource: src, utmMedium: med, createdAt: t, userId: uid } });
  const depth = s % 7;
  for (let d = 0; d <= depth && d < steps.length; d++) await prisma.userJourneyEvent.create({ data: { sessionId: sid, name: steps[d]!, toolId: d === 5 ? "compress" : null, createdAt: t, userId: uid } });
}

// Onay bekleyen sosyal gönderi
await prisma.socialPost.createMany({
  data: [0, 1].map((i) => ({ platform: "INSTAGRAM" as const, guid: `onizleme-g-${i}`, dayKey: "2026-12-06", title: "Örnek gönderi " + i, linkUrl: "https://example.test/blog/ornek", body: "Örnek gönderi metni", status: "DRAFT" as const, scheduledAt: ago(-1) })),
});

console.log("sahte veri yazıldı");
process.exit(0);
