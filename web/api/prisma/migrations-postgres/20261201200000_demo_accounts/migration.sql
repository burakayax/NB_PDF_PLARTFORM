-- Demo hesapları: yeni tablolar + yasal kayıtlara "demoda kullanıldı" belirteci. Yalnız ekleme yapar.
-- AlterTable
ALTER TABLE "download_logs" ADD COLUMN IF NOT EXISTS "is_demo" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "contract_review_logs" ADD COLUMN IF NOT EXISTS "is_demo" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "output_records" ADD COLUMN IF NOT EXISTS "is_demo" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "ai_request_logs" ADD COLUMN IF NOT EXISTS "is_demo" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "financial_record_archives" ADD COLUMN IF NOT EXISTS "is_demo" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "legal_acceptance_logs" ADD COLUMN IF NOT EXISTS "is_demo" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE IF NOT EXISTS "demo_accounts" (
    "id" TEXT NOT NULL,
    "user_id" TEXT,
    "email_snapshot" TEXT NOT NULL,
    "name_snapshot" TEXT,
    "company" TEXT,
    "note" TEXT,
    "plan" "Plan" NOT NULL,
    "config" JSONB NOT NULL,
    "start_mode" TEXT NOT NULL,
    "duration_hours" INTEGER,
    "starts_at" TIMESTAMP(3),
    "ends_at" TIMESTAMP(3),
    "first_login_deadline" TIMESTAMP(3),
    "first_login_at" TIMESTAMP(3),
    "last_login_at" TIMESTAMP(3),
    "suspended_at" TIMESTAMP(3),
    "ended_at" TIMESTAMP(3),
    "converted_at" TIMESTAMP(3),
    "converted_plan" "Plan",
    "purged_at" TIMESTAMP(3),
    "released_at" TIMESTAMP(3),
    "notice_seen_at" TIMESTAMP(3),
    "consent_accepted_at" TIMESTAMP(3),
    "cookie_choice" TEXT,
    "reminder_sent_for" TIMESTAMP(3),
    "reminder_sent_at" TIMESTAMP(3),
    "trial_granted_at" TIMESTAMP(3),
    "must_change_password" BOOLEAN NOT NULL DEFAULT false,
    "email_status" TEXT NOT NULL DEFAULT 'NOT_SENT',
    "email_sent_at" TIMESTAMP(3),
    "email_error" TEXT,
    "created_by_email" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "demo_accounts_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "demo_accounts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "demo_counters" (
    "demo_account_id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "demo_counters_pkey" PRIMARY KEY ("demo_account_id","key"),
    CONSTRAINT "demo_counters_demo_account_id_fkey" FOREIGN KEY ("demo_account_id") REFERENCES "demo_accounts"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "demo_record_archives" (
    "id" TEXT NOT NULL,
    "demo_account_id" TEXT NOT NULL,
    "original_user_id" TEXT NOT NULL,
    "email_snapshot" TEXT NOT NULL,
    "is_demo" BOOLEAN NOT NULL DEFAULT true,
    "payload" JSONB NOT NULL,
    "retain_until" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "demo_record_archives_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "demo_accounts_user_id_key" ON "demo_accounts"("user_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "demo_accounts_created_at_idx" ON "demo_accounts"("created_at");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "demo_accounts_ends_at_idx" ON "demo_accounts"("ends_at");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "demo_record_archives_email_snapshot_idx" ON "demo_record_archives"("email_snapshot");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "demo_record_archives_retain_until_idx" ON "demo_record_archives"("retain_until");
