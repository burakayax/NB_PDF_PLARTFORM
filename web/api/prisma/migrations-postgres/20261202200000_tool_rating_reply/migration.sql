-- Araç puanı yorumuna geri dönüş: üye kimliği, isteğe bağlı e-posta, yanıt kaydı.
ALTER TABLE "tool_ratings" ADD COLUMN IF NOT EXISTS "user_id" TEXT;
ALTER TABLE "tool_ratings" ADD COLUMN IF NOT EXISTS "contact_email" TEXT;
ALTER TABLE "tool_ratings" ADD COLUMN IF NOT EXISTS "replied_at" TIMESTAMP(3);
ALTER TABLE "tool_ratings" ADD COLUMN IF NOT EXISTS "reply_text" TEXT;
