-- Araç puanı yorumuna geri dönüş: üye kimliği, isteğe bağlı e-posta, yanıt kaydı.
ALTER TABLE "tool_ratings" ADD COLUMN "user_id" TEXT;
ALTER TABLE "tool_ratings" ADD COLUMN "contact_email" TEXT;
ALTER TABLE "tool_ratings" ADD COLUMN "replied_at" DATETIME;
ALTER TABLE "tool_ratings" ADD COLUMN "reply_text" TEXT;
