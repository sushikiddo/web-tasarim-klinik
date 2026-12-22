# Akıllı Klinik sitesi: görev tarifi

Web Tasarımının Temelleri finali. Şartlar: `tasarim/SARTLAR.md` (puan tablosu dahil, oku). Tasarım: `tasarim/son/` (1440 px web sayfaları, Layer Comp durumları, 390x844 mobil ekranlar, stil rehberi). Hoca siteyi tasarımla yan yana karşılaştıracak. **Tasarımda olmayan süs ekleme.**

Metin, ölçü, koordinat ve renklerin kaynağı (yalnız oku): `/Users/onurcan/Projects/grafik-animasyon-klinik/tasarim/` içinde `web.js`, `web-kardiyoloji.js`, `web-iletisim.js`, `mobil*.js`, `lib/tokens.js`, `lib/icons.js`, `lib/kroki.js`, `lib/kapiTabelasi.js`, `stil-rehberi.js`.

## Mimari (bağımlılık yok)
- `build.js` (Node, yalnız standart kütüphane): `src/` → `dist/`. `npm run build`. package.json'da bağımlılık yok.
- `src/components/`: header, footer, düğme, kat rozeti, kapı tabelası, form alanı, bölüm başlığı vb. her biri **bir kez** yazılır (string döndüren JS fonksiyonu).
- `src/pages/`: sayfa şablonları. `src/i18n/tr.js`, `en.js`: tüm görünen metinler. TR kökte (`/`, `/kardiyoloji/`, `/iletisim/`), EN `/en/`, `/en/cardiology/`, `/en/contact/`.
- `src/styles/`: `tokens.css` (renk, font, boşluk, köşe: tek yer) + diğerleri; `src/scripts/`; `assets/` olduğu gibi kopyalanır.
- Tüm bağlantılar **göreli** olsun: site hem kök alan adında hem `kullanici.github.io/depo/` altında çalışmalı.
- Kök dizindeki eski `index.html`, `css/`, `js/` içeriği `src/`'ye taşınır ve eskileri silinir.
- Mobile first CSS: temel kurallar telefon, `min-width` ile 768 ve 1440.
- Kod sade ve okunur: öğrenci videoda yapısını anlatacak.

## Aşamalar
Sana hangi aşama söylendiyse **yalnız onu** yap.
1. Altyapı (build, bileşenler, tokens, header/footer/düğme durumları) + **ana sayfa TR**, `son/web-anasayfa.jpg`'ye göre (eski sayfa eski tasarımdan; değişen kapı tabelaları, kroki harita, tarihler vb. güncellenir). Bölümler açılır menüsü (`web-comp-02`), düğme hover (`web-comp-03`), kat seçilince tablo filtresi + kat planı (`web-comp-04`). 3D bina modeli korunur.
2. Kardiyoloji (`web-icsayfa1`) ve İletişim (`web-icsayfa2`) sayfaları, formlar (label, doğrulama mesajları, gerçek gönderim yok), 404.
3. İngilizce sürüm ve dil değiştirme (aynı sayfanın diğer diline gider).
4. Telefon (390) ve tablet (768): mobil ekranlar (`mobil-ekran1..3`) renk, hamburger menü ve düzen örneği; randevu detayı görünümü Kardiyoloji sayfasının telefon hâlinde karşılık bulur. Dokunma alanı ≥ 44 px, yatay taşma yok.
5. SEO/GEO/erişilebilirlik/performans: sayfa başına title, description, Open Graph, sitemap.xml, robots.txt, JSON-LD, llms.txt, WebP görseller + lazy, klavye (Tab/Enter/Esc), odak halkası, prefers-reduced-motion, küçük mikro etkileşimler.
