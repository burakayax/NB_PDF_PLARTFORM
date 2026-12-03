# Demo kayıtlarında kişisel veri saklama (2026-12-02)

**Karar (uygulandı):** Yönetici bir demo hesabını silince ad, şirket ve not hemen silinir. E-posta adresi itiraz/ispat için **365 gün** saklanır, sonra otomatik **anonimleştirilir** (`silindi-xxxxxxxx@anonim.invalid`). Tarihler ve sayaçlar kişisel veri olmadığı için kalır.

- **Süre seçimi:** Silinen demo arşiviyle (`DEMO_ARCHIVE_RETENTION_DAYS`), yapay zekâ istek defteri ve çıktı parmak izi kayıtlarıyla aynı 365 gün. Hepsi aynı gerekçeye dayanıyor: kullanıcı "demo süremi kestiler" ya da benzer bir itiraz getirirse kanıt.
- **Çalışma:** Her gün 03:50, `anonymizeDeletedDemoRecords` (web/api/src/modules/demo/demo.lifecycle.ts). Silme tarihi + 365 gün dolan her kayıt bir sonraki çalışmada anonimleşir. İşlem denetim günlüğüne "RETENTION_ANONYMIZE_DEMO_RECORDS" olarak yazılır.
- **Dayanak (kaynak: KVKK Silme, Yok Etme veya Anonim Hale Getirme Yönetmeliği, kvkk.gov.tr):** Amacı biten veri silinir/anonimleştirilir; periyodik imha aralığı en fazla 6 ay olabilir (günlük çalışan görev bunun çok altında); imha kayıtları en az 3 yıl tutulur (denetim günlüğü satırı bu işe yarar).
- **Henüz doğrulanmadı:** 365 günün hukuki zamanaşımıyla (itiraz/dava süresi) uyumu. Bu bir hukuki görüş konusudur; avukat/muhasebeci farklı süre söylerse tek sabit değişir (`DELETED_DEMO_PERSONAL_DATA_DAYS`).
- **Kapsam dışı:** Ücretsize dönen demo kullanıcısı normal bir üyedir; hesabı kendisi silene kadar kalır. Denetim günlüğündeki "demo hesabı oluşturuldu: e-posta" satırlarının kendi saklama kuralı ayrıca değerlendirilmeli.
