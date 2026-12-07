# Fotoğraf araçları: sosyal medya paketi (2026-12-06)

Durum: HAZIRLIK. Hiçbir platforma paylaşım yapılmadı, hiçbir canlı ayar değişmedi. Yayın kararı Patron'da.

## Dosyalar nerede

- Videolar (repoda tutulmaz, `.mp4`): Masaüstü `foto-videolar-1`. Her araç için üç sürüm:
  - `<ad>.mp4` kapanışta "Bağlantı profilde" (Instagram, TikTok)
  - `<ad>-aciklama.mp4` "Bağlantı açıklamada" (YouTube Shorts)
  - `<ad>-yorum.mp4` "Bağlantı yorumlarda" (Facebook)
  - Adlar: `uzanti-degistir`, `fotograflari-birlestir`, `resimden-yaziya-cevir`, `konum-bilgisi-sil`. Süre yaklaşık 43 sn, 1080x1920.
- Kapaklar: `web/frontend/public/reel-covers/{resim-donusturucu,fotograflari-birlestirme,resimden-yaziya-cevir,exif-silme}.jpg`
- Sahneler: `web/frontend/scripts/tool-reels/scenes/<araç>.html`; müzik `scenes/muzik.mjs`; kapak metni `tool-reels/cover-specs.mjs`
- Paylaşım metinleri (kod): `web/api/src/modules/social/tool-reel-catalog.ts`, `tool-reel-about.ts`, `tool-reel-youtube-titles.ts`
- Blog yazılarının 5 slaytlık Instagram metni: `web/frontend/src/blog/blogContentFoto.mjs` (`FOTO_CAROUSELS`). 7 yazının hepsi sosyal kuyruğa girer (RSS, anahtar kelime bankası ve kaydırmalı gönderi kaynağında doğrulandı).

## Panelden nasıl yayınlanır

Araç videoları sistemde "sahnesi olan araç" listesiyle döner. Bu dal birleşip yayına girince 4 araç listeye girer; panelde "Araç videoları" sekmesinde taslak olarak görünür, "Zamanlama"dan sıklık açıksa sırası gelince Instagram/Facebook Reels ve YouTube için taslak hazırlanır. Videoyu paylaşım zamanı yaklaşınca sistem kendisi üretir (Linux üretimi bu araçlar için henüz denenmedi). Elle paylaşmak isterseniz masaüstündeki üç sürümü ilgili platforma yükleyin.

## Metin taslakları (Patron onayı bekliyor)

### Resim Dönüştürücü
- Başlık: Fotoğraf açılmıyor mu? Uzantısını değiştir
- Açıklama: iPhone'dan gelen HEIC bilgisayarda ya da bir formda açılmıyor mu? Fotoğrafın türünü JPG, PNG, WebP, AVIF, GIF, BMP, TIFF ya da ICO olarak değiştir. Dosyanın adını elle değiştirmek türünü değiştirmez. Dosyaların cihazında işlenir. pdfplatform.app
- Etiketler (IG en çok 5): #heicjpg #uzantıdeğiştir #fotoğraf #pdfplatform #dosyadönüştürme
- EN: Photo won't open? Change its file type. Turn an iPhone HEIC into JPG, or save a JPG as PNG, WebP, AVIF, GIF, BMP, TIFF or ICO. Your files are processed on your device. #heictojpg #imageconverter #pdfplatform

### Fotoğrafları Birleştirme
- Başlık: Birkaç fotoğrafı tek görselde birleştir
- Açıklama: Form tek görsel istiyor ama elinde birkaç fotoğraf ya da ekran görüntüsü var. Alt alta ya da yan yana birleştir, sırayı sen belirle. Dosyaların cihazında işlenir. pdfplatform.app
- Etiketler: #fotoğrafbirleştirme #resimbirleştirme #ekrangörüntüsü #pdfplatform #fotoğraf
- EN: One image wanted, several photos in hand? Join them top to bottom or side by side and set the order yourself. #mergephotos #combineimages #pdfplatform

### Resimden Yazıya Çevirme
- Başlık: Fotoğraftaki yazıyı yeniden yazma: metne çevir
- Açıklama: Not ya da belge fotoğrafındaki yazıyı elle yazmak yerine araç okusun, sen kopyala. Türkçe ve İngilizce okunur; net ve büyük yazılı fotoğrafta sonuç daha iyi olur, metni göndermeden önce gözden geçir. Dosyaların cihazında işlenir. pdfplatform.app
- Etiketler: #resimdenyazı #ocr #notçıkarma #pdfplatform #öğrenci
- EN: Don't retype the text in a photo: let the tool read it, then copy. Turkish and English are read; check the text before you send it. #imagetotext #ocr #pdfplatform

### EXIF ve Konum Bilgisi Silme
- Başlık: Paylaşmadan önce fotoğraftaki konumu sil
- Açıklama: Telefonla çekilen fotoğraf, çekildiği yerin konumunu, cihaz adını ve zamanı içinde taşıyabilir. Paylaşmadan önce içinde neler olduğunu gör ve sil. Dosyaların cihazında işlenir. pdfplatform.app
- Etiketler: #fotoğrafkonum #exif #gizlilik #pdfplatform #ikinciel
- EN: A phone photo can carry where it was taken, the device name and the time. See what is inside and remove it before sharing. #exifremover #photoprivacy #pdfplatform

Not: Etiket erişimi belirlemez; erişim biçimden (Reels, kaydırmalı gönderi) gelir. Instagram gönderi başına 5 etiket sayar.

## Yapılan kayıtlar
- Pinterest pano tablosuna 35 foto aracı eklendi (ayrı foto panosu yok; mevcut panolara; Patron isterse ayrı pano açılır).
- Bu dal sosyal sistemi origin/main ile aynı sürüme getirdi (sahne tabanlı video sistemi eski dalda yoktu) ve SocialExclusion tablosu + göçü eklendi.
- Kapanış vitrini için 4 yeni yerleşim: pervane, saat, damla, dama.
