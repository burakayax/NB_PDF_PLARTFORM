-- İlk 7 gün yapay zekâ sınırı. Yalnız BOŞ sütun ekler, veri değiştirmez.
ALTER TABLE "PaymentCheckout" ADD COLUMN IF NOT EXISTS "ai_used_before" INTEGER;
ALTER TABLE "PaymentCheckout" ADD COLUMN IF NOT EXISTS "ai_used_before_month" TEXT;
ALTER TABLE "PaymentCheckout" ADD COLUMN IF NOT EXISTS "ai_full_access_at" TIMESTAMP(3);
ALTER TABLE "PaymentCheckout" ADD COLUMN IF NOT EXISTS "ai_full_access_by_user_id" TEXT;
