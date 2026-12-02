-- Demo listesinden kaldırılan kayıt: satır silinmez, yalnız listede gösterilmez.
ALTER TABLE "demo_accounts" ADD COLUMN "list_hidden_at" TIMESTAMP(3);
