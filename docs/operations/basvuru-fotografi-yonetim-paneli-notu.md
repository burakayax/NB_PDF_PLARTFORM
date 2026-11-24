# Yapılacak: Başvuru Fotoğrafı kurallarının yönetim panelinden düzenlenmesi

Durum: NOT (henüz yapılmadı). Amaç: Patron haftada bir resmî sayfaları elle kontrol edip değerleri panelden değiştirsin; araç, değiştirilen değerlere göre dosya üretsin. Kod değişikliği ve yeniden yayın gerekmesin.

## Bugün nerede duruyor
- Kurallar kod içinde sabit: `web/frontend/src/lib/applicationPhoto/rules.ts`.
- Değiştirmek için kod düzenlenip site yeniden yayınlanıyor.

## Panelde her kural için düzenlenecek alanlar
1. **Görünen ad** (TR / EN) ve **kısa açıklama** (TR / EN).
2. **Kural türü**: Resmî (kaynak okundu) / Yaygın ölçü / Ekranda yazan sınırı kullanıcı girer.
3. **Çıktı ölçüsü**: genişlik × yükseklik (piksel); varsa en az / en çok piksel; fiziksel ölçü (mm).
4. **Dosya boyutu**: en az KB, en çok KB.
5. **Dosya biçimi**: JPEG / PNG.
6. **Zemin şartı**: açık zemin / düz beyaz / fark etmez.
7. **Kare olmalı mı** (evet/hayır).
8. **İpuçları listesi** (TR / EN): satır ekle, sil, sırala.
9. **Kaynak**: resmî sayfa adresi, adı.
10. **Son kontrol tarihi** ve **kim kontrol etti**: yalnızca Patron "okudum, doğru" derse tarih güncellenir (otomatik bugünün tarihi basılmaz).
11. **Açık / kapalı**: kuralı listede göster veya gizle.
12. **Sıra ve grup**: hangi kategoride, kaçıncı sırada görünecek.
13. **Varsayılan seçili kural**: araç açılınca hangisi seçili gelsin (boş bırakılabilir).
14. **"Bilmiyorum" için güvenli varsayılan** (şu an 600 px) ve varsayılan KB.

## Mutlaka sağlanacak davranış
- Panelde bir değer değişince araç, bir sonraki açılışta **yeni değerle dosya üretir**. Örnek: 600×600 / 240 KB yerine 700×700 / 200 KB yazılırsa çıktı 700×700 olur ve 200 KB'ı geçmez; denetim listesi ve ekrandaki metinler de yeni rakamı gösterir.
- Rakam tek yerden gelir: ekran metni, denetim ve dosya üretimi aynı kayıttan okur (iki yerde farklı rakam olamaz).
- Panel kaydetmeden önce **tutarlılık denetimi** yapar: en az ≤ en çok, KB ≥ 1, oran ile ölçü uyumlu, kare kuralında genişlik = yükseklik.
- Eski değerler **geçmişte** tutulur (kim, ne zaman, neyden neye). Yanlış girişte tek tıkla geri alınır.
- Panel kapalıyken ya da kayıt okunamazsa araç, koddaki **yedek varsayılanlarla** çalışır (araç hiçbir zaman boş kalmaz).
- Tarih yalnızca "resmî okundu" işaretiyle yazılır. Okunmamış kuralda ekranda "yaygın ölçü, sayfa doğrudan okunmadı" uyarısı çıkar.

## Haftalık elle kontrol listesi (panelde)
- Her kuralın yanında "kaynak sayfayı aç" bağlantısı, son kontrol tarihi ve **"7 günden eski"** uyarısı.
- Bot korumalı sayfalar (ör. ABD Dışişleri) için "elle kontrol et" işareti.
- Toplu görünüm: hangi kural kaç gündür kontrol edilmedi.

## Teknik yön (uygulama zamanı için)
- Kurallar veritabanında (SiteSetting benzeri ya da ayrı tablo) JSON olarak saklanır; ön yüz açılışta bu listeyi okur, önbelleğe alır; hata olursa koddaki yedeğe döner.
- Admin yetkisi ve denetim kaydı (AdminAuditLog) kullanılır.
- Panel sayfası mevcut yönetim paneli stiline uyar (tablo + düzenleme penceresi).
- Gerekçe: bu iş canlıya çıkış sonrası yapılacak; SEO/operasyon oturumuyla ve Patron onayıyla planlanır.
