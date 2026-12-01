-- Business imza havuzu: isteğin hangi ekibin hakkından düştüğü. Yalnız BOŞ sütun ekler, veri değiştirmez.
ALTER TABLE "signature_requests" ADD COLUMN IF NOT EXISTS "pool_owner_id" TEXT;
CREATE INDEX IF NOT EXISTS "signature_requests_pool_owner_id_created_at_idx" ON "signature_requests"("pool_owner_id", "created_at");
