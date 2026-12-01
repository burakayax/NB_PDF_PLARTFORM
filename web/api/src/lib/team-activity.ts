/**
 * EKİP RAPORU KAYITLARI — sunucuda tutulur.
 *
 * NEDEN: Kayıt eskiden tarayıcıdan, yalnız birkaç indirme yolunda gönderiliyordu; dosya boyutu hiç
 * gönderilmediği için raporda "işlenen veri" hep 0 görünüyordu. Artık hak düşülen her sunucu işlemi
 * ve her yapay zekâ işlemi burada kaydedilir. Cihazda çalışan araçlar sunucuya uğramadığı için
 * rapora girmez (gizlilik: dosya cihazdan çıkmaz).
 *
 * Kayıt hatası asıl işlemi asla bozmaz.
 */
import { prisma } from "./prisma.js";

const TOOL_NAMES_TR: Record<string, string> = {
  merge: "PDF Birleştir",
  split: "PDF Böl",
  compress: "PDF Sıkıştır",
  "pdf-to-word": "PDF'ten Word'e",
  "word-to-pdf": "Word'den PDF'e",
  "pdf-to-excel": "PDF'ten Excel'e",
  "excel-to-pdf": "Excel'den PDF'e",
  "pdf-to-ppt": "PDF'ten PowerPoint'e",
  "ppt-to-pdf": "PowerPoint'ten PDF'e",
  "pdf-to-image": "PDF'ten Görsele",
  "image-to-pdf": "Görselden PDF'e",
  "html-to-pdf": "HTML'den PDF'e",
  "pdf-to-text": "PDF'ten Metne",
  "pdf-to-pdfa": "PDF'ten PDF/A'ya (Arşiv)",
  "delete-pages": "Sayfa Sil",
  "organize-pdf": "Sayfaları Düzenle",
  "rotate-pages": "Sayfa Döndür",
  watermark: "Filigran Ekle",
  "page-numbers": "Sayfa Numarası",
  "unlock-pdf": "PDF Şifre Kaldır",
  encrypt: "PDF Şifrele",
  "repair-pdf": "PDF Onar",
  "flatten-pdf": "PDF Düzleştir",
  "grayscale-pdf": "PDF Siyah-Beyaz",
  "resize-pdf": "Sayfa Boyutu Değiştir",
  "extract-images": "PDF'ten Görsel Çıkar",
  "ai-summarize": "Yapay Zekâ: Özet",
  "ai-chat": "Yapay Zekâ: Sohbet",
  "ai-translate": "Yapay Zekâ: Çeviri",
  "ai-extract": "Yapay Zekâ: Veri Çıkarma",
};

export function teamToolName(toolId: string): string {
  const batch = toolId.startsWith("batch-");
  const base = batch ? toolId.slice("batch-".length) : toolId;
  const name = TOOL_NAMES_TR[base] ?? base;
  return batch ? `${name} (toplu)` : name;
}

async function acceptedMemberId(userId: string): Promise<string | null> {
  const member = await prisma.teamMember.findFirst({
    where: { userId, inviteStatus: "ACCEPTED" },
    select: { id: true },
  });
  return member?.id ?? null;
}

export async function recordTeamActivity(userId: string, toolId: string): Promise<void> {
  try {
    const memberId = await acceptedMemberId(userId);
    if (!memberId) return;
    await prisma.teamMemberActivity.create({
      data: { memberId, toolId, toolName: teamToolName(toolId), status: "SUCCESS" },
    });
  } catch {
    /* rapor kaydı hizmeti durdurmaz */
  }
}

/** Teslim edilen dosyanın boyutu/sayfası, aynı işlemin az önce açılan kaydına eklenir. */
export async function attachTeamActivityFile(
  userId: string,
  toolId: string,
  fileSizeMB: number | null,
  pageCount: number | null,
): Promise<void> {
  if (fileSizeMB === null && pageCount === null) return;
  try {
    const memberId = await acceptedMemberId(userId);
    if (!memberId) return;
    const row = await prisma.teamMemberActivity.findFirst({
      where: {
        memberId,
        toolId,
        fileSizeMB: null,
        createdAt: { gte: new Date(Date.now() - 15 * 60 * 1000) },
      },
      orderBy: { createdAt: "desc" },
      select: { id: true },
    });
    if (!row) return;
    await prisma.teamMemberActivity.update({ where: { id: row.id }, data: { fileSizeMB, pageCount } });
  } catch {
    /* rapor kaydı hizmeti durdurmaz */
  }
}
