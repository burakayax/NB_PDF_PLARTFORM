-- Süreli ek koltuk + kredi iadesinin kaynağı. Yalnız yeni tablo ve BOŞ sütun ekler, veri değiştirmez.
CREATE TABLE IF NOT EXISTS "team_seat_grants" (
  "id" TEXT NOT NULL,
  "team_id" TEXT NOT NULL,
  "seats" INTEGER NOT NULL,
  "ends_at" TIMESTAMP(3) NOT NULL,
  "checkout_conversation_id" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "team_seat_grants_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "team_seat_grants_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "teams"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX IF NOT EXISTS "team_seat_grants_checkout_conversation_id_key" ON "team_seat_grants"("checkout_conversation_id");
CREATE INDEX IF NOT EXISTS "team_seat_grants_team_id_ends_at_idx" ON "team_seat_grants"("team_id", "ends_at");
ALTER TABLE "PaymentCheckout" ADD COLUMN IF NOT EXISTS "seat_term" TEXT;
ALTER TABLE "contract_review_logs" ADD COLUMN IF NOT EXISTS "charge_detail" TEXT;

-- Yönetici paket sahibi adına aldıysa kim aldı
ALTER TABLE "PaymentCheckout" ADD COLUMN IF NOT EXISTS "purchased_by_user_id" TEXT;
