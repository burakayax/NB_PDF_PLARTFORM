-- "Bir daha önerme" listesi: panelden kalıcı dışlanan yazı / araç videosu.
CREATE TABLE IF NOT EXISTS "social_exclusions" (
    "guid" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "link_url" TEXT NOT NULL DEFAULT '',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "social_exclusions_pkey" PRIMARY KEY ("guid")
);
