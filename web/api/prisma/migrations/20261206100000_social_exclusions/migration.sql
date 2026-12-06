-- "Bir daha önerme" listesi: panelden kalıcı dışlanan yazı / araç videosu.
CREATE TABLE "social_exclusions" (
    "guid" TEXT NOT NULL PRIMARY KEY,
    "kind" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "link_url" TEXT NOT NULL DEFAULT '',
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
