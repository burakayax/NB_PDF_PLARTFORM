-- Robotun anlayamadığı sorular ve Patron'un bunlara bağladığı araçlar.
CREATE TABLE "assistant_misses" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "key" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 1,
    "status" TEXT NOT NULL DEFAULT 'open',
    "phrase" TEXT NOT NULL DEFAULT '',
    "tool_ids" TEXT NOT NULL DEFAULT '',
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "last_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX "assistant_misses_key_key" ON "assistant_misses"("key");
CREATE INDEX "assistant_misses_status_count_idx" ON "assistant_misses"("status", "count");
