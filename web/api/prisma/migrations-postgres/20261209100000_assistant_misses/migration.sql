-- Robotun anlayamadığı sorular ve Patron'un bunlara bağladığı araçlar.
CREATE TABLE IF NOT EXISTS "assistant_misses" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 1,
    "status" TEXT NOT NULL DEFAULT 'open',
    "phrase" TEXT NOT NULL DEFAULT '',
    "tool_ids" TEXT NOT NULL DEFAULT '',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "last_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "assistant_misses_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "assistant_misses_key_key" ON "assistant_misses"("key");
CREATE INDEX IF NOT EXISTS "assistant_misses_status_count_idx" ON "assistant_misses"("status", "count");
