-- Demo hesapları: yeni tablolar + yasal kayıtlara "demoda kullanıldı" belirteci. Yalnız ekleme yapar.
ALTER TABLE "download_logs" ADD COLUMN "is_demo" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "contract_review_logs" ADD COLUMN "is_demo" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "output_records" ADD COLUMN "is_demo" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "ai_request_logs" ADD COLUMN "is_demo" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "financial_record_archives" ADD COLUMN "is_demo" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "legal_acceptance_logs" ADD COLUMN "is_demo" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "demo_accounts" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "user_id" TEXT,
    "email_snapshot" TEXT NOT NULL,
    "name_snapshot" TEXT,
    "company" TEXT,
    "note" TEXT,
    "plan" TEXT NOT NULL,
    "config" JSONB NOT NULL,
    "start_mode" TEXT NOT NULL,
    "duration_hours" INTEGER,
    "starts_at" DATETIME,
    "ends_at" DATETIME,
    "first_login_deadline" DATETIME,
    "first_login_at" DATETIME,
    "last_login_at" DATETIME,
    "suspended_at" DATETIME,
    "ended_at" DATETIME,
    "converted_at" DATETIME,
    "converted_plan" TEXT,
    "purged_at" DATETIME,
    "released_at" DATETIME,
    "notice_seen_at" DATETIME,
    "consent_accepted_at" DATETIME,
    "cookie_choice" TEXT,
    "reminder_sent_for" DATETIME,
    "reminder_sent_at" DATETIME,
    "trial_granted_at" DATETIME,
    "must_change_password" BOOLEAN NOT NULL DEFAULT false,
    "email_status" TEXT NOT NULL DEFAULT 'NOT_SENT',
    "email_sent_at" DATETIME,
    "email_error" TEXT,
    "created_by_email" TEXT NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "demo_accounts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "demo_counters" (
    "demo_account_id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,

    PRIMARY KEY ("demo_account_id", "key"),
    CONSTRAINT "demo_counters_demo_account_id_fkey" FOREIGN KEY ("demo_account_id") REFERENCES "demo_accounts" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "demo_record_archives" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "demo_account_id" TEXT NOT NULL,
    "original_user_id" TEXT NOT NULL,
    "email_snapshot" TEXT NOT NULL,
    "is_demo" BOOLEAN NOT NULL DEFAULT true,
    "payload" JSONB NOT NULL,
    "retain_until" DATETIME NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateIndex
CREATE UNIQUE INDEX "demo_accounts_user_id_key" ON "demo_accounts"("user_id");

-- CreateIndex
CREATE INDEX "demo_accounts_created_at_idx" ON "demo_accounts"("created_at");

-- CreateIndex
CREATE INDEX "demo_accounts_ends_at_idx" ON "demo_accounts"("ends_at");

-- CreateIndex
CREATE INDEX "demo_record_archives_email_snapshot_idx" ON "demo_record_archives"("email_snapshot");

-- CreateIndex
CREATE INDEX "demo_record_archives_retain_until_idx" ON "demo_record_archives"("retain_until");
