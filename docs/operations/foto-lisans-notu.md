# Fotoğraf araçları — bağımlılık lisansları ve açık noktalar

Yeni fotoğraf araçlarında ÜCRETLİ/ticari lisanslı paket kullanılmaz. Kullanılanlar:

| Paket | Lisans | Kullanım |
|---|---|---|
| heic-to (libheif) | LGPL-3.0 | iPhone HEIC dosyalarını cihazda açma |
| @jsquash/avif (libavif) | Apache-2.0 / BSD-2 | AVIF çıktısı (yalnız AVIF seçilince yüklenen WASM) |
| fflate | MIT | ZIP üretimi |
| pica | MIT | Lanczos ölçekleme |
| pdf-lib | MIT | PDF çıktıları |
| lucide-react | ISC | Simgeler |

## Açık nokta (finans-yasal birimine)
- **LGPL-3.0:** `heic-to` ayrı bir dosyaya (`heic-decoder` chunk) ayrılır, ana pakete karışmaz;
  üretim derlemesinde karıştırma (obfuscation) varsayılan olarak KAPALI (`VITE_DISABLE_OBFUSCATION`).
  Karıştırma açılırsa bu chunk dışarıda bırakılmalıdır.
- **HEVC patentleri:** HEIC, HEVC codec'ini kullanır. Kütüphane ücretsizdir ancak HEVC patent
  havuzlarının lisans konusu hukuki bir gri alandır ve her HEIC çözücüyü (rakipler dahil) ilgilendirir.
  Hukuki görüş alınmalıdır.
- HEIC dosyası sunucuya gönderilmez; çözme tarayıcıda yapılır (gizlilik vaadi korunur).
