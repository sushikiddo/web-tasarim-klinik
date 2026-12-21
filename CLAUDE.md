# Web Tasarım Klinik

Okul projesi: `~/Projects/grafik-animasyon-klinik` içindeki Photopea tasarımını HTML/CSS siteye birebir dökmek.

- Beyin notu: `~/Documents/Beyin/🏰 300-Projects/web-tasarim-klinik/` (durum + Kurallar.md). İşe başlamadan oku, iş bitince güncelle.
- Masaüstü ve telefon görünümü; tasarımda olmayan süs ekleme.
- Yayın, push ve deploy öncesi kullanıcıya sor.

## Durum (2026-12-21)
- Site kuruldu: `index.html`, `css/site.css`, `js/site.js` (kat filtresi, leader hizası, 3D yükleyici), `js/bina3d.js` (Three.js 0.187 yerel, `assets/vendor/three/`; `bina.glb` sürüklenerek döner). Kaynak tasarım `tasarim/web-anasayfa.png` (v2, `grafik-animasyon-klinik` `ba0e0fe`), görev metni `tasarim/BRIEF-SITE.md`.
- `file://` ile açılınca 3D yüklenmez (ES modül), bina-kesit PNG'si + etiketler görünür; 3D için yerel sunucu: `python3 -m http.server`.
- Fontlar indirilmedi: Windows'ta Bahnschrift/Segoe UI/Consolas, Mac'te DIN Alternate/system-ui/SF Mono yedeği.
- Denetim: 1440 ve 390 px Playwright ekran görüntüsü, yatay taşma yok, konsol temiz.
- Açık: hocanın şartları (sayfa sayısı, teslim biçimi) gelince diğer sayfalar.
