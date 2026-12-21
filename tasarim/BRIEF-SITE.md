# Görev: Akıllı Klinik ana sayfa tasarımını HTML/CSS/JS siteye birebir dök

Okul projesi. Tasarım Grafik Animasyon dersinde PSD olarak yapıldı; şimdi Web Tasarım dersi için aynı sayfa site olacak. Hoca yapay zekâ işi görünümüne çok dikkat ediyor: **tasarımda olmayan hiçbir süs ekleme** (gölge, gradyan, cam, animasyonlu giriş, rozet, ikon kutusu yok).

## Kaynaklar (oku)
- Tasarım görseli: `tasarim/web-anasayfa.png` (1440×5851). Bölüm bölüm dilimler: `tasarim/w00.png` … `w06.png` (her biri 900 px yükseklik, sırayla).
- Tasarımı üreten kod, **tüm metinler, koordinatlar, boyutlar, renkler burada**: `/Users/onurcan/Projects/grafik-animasyon-klinik/tasarim/web.js`, `.../tasarim/lib/tokens.js`, `.../tasarim/lib/doc.js`, `.../tasarim/lib/icons.js`. Metinleri harfi harfine buradan al, ölçüleri (px) buradan oku.
- Yön ve yasaklar: `tasarim/YON.md`.

## Hazır varlıklar (dokunma, yalnız kullan)
- `assets/3d/bina-kesit.png` (1600×1400, saydam; giriş bölümündeki bina kesiti), `assets/3d/kat-2-rota.png` (1600×1000; yol bulma kat planı), `assets/3d/bina-kesit.json` (render içindeki piksel koordinatları: `bina-kesit.kat_K3` vb. leader çizgisi noktaları, `kat-2-rota.asansor`, `oda_204`, `rota_orta`).
- `assets/3d/bina.glb`: aynı binanın glTF modeli. Kök düğümler `kat_Z` (y=0), `kat_K1` (y=9.6), `kat_K2` (y=19.2), `kat_K3` (y=28.8), `asansor_saft_hatlari`. Bina x −11..+11, z −6.5..+6.5 (Y yukarı). Malzemeler mat (`mat_duvar`, `mat_doseme`, `mat_kat_K2` …).
- `assets/img/mobil-ekran.png` (390×844): mobil uygulama ekranı; "05 Mobil uygulama" bölümündeki telefon çerçevesinin içine bu görsel konur.
- Three.js 0.187 yerelde: `assets/vendor/three/three.module.js` (+`three.core.js`), `assets/vendor/three/addons/loaders/GLTFLoader.js`, `addons/controls/OrbitControls.js`, `addons/utils/*`. Import map ile bağla: `"three": "./assets/vendor/three/three.module.js"`, `"three/addons/": "./assets/vendor/three/addons/"`. CDN, npm, derleyici yok.

## Üretilecek dosyalar
`index.html`, `css/site.css`, `js/bina3d.js` (modül), gerekiyorsa `js/site.js` (küçük: tablo kat filtresi). Başka dosya yok.

## Sayfa
Tasarımdaki sırayla, aynı metin ve düzen: üst bar → giriş (başlık, açıklama, iki düğme, saat/adres/otopark tablosu; sağda bina kesiti + 4 kat etiketi leader çizgileriyle; "Modeli sürükleyerek döndürebilirsiniz") → 01 Bugün açık bölümler (tablo + Tümü/Z/K1/K2/K3 filtresi) → 02 Binada yol bulma (4 adım, kat renk kodları, sağda kat-2-rota render'ı üstüne "Asansör · Merdiven", "Asansör → Oda 204 · 35 m", "K2 Oda 204 · Kardiyoloji" etiketleri JSON koordinatlarıyla) → 03 Tahlil sonucu belgesi + 3 madde + düğme → 04 Hekimlerimiz (6 satır liste, gün kutucukları) → 05 Mobil uygulama (telefon çerçevesi içinde `mobil-ekran.png`, 4 madde, App Store / Google Play düğmeleri) → 06 Ulaşım ve iletişim (harita yer tutucu aynı tasarımdaki gibi kalsın) → koyu alt bilgi.

- Anlamlı HTML: `header/nav/main/section/footer`, gerçek `<table>` (bugün açık bölümler, tahlil sonucu, çalışma saatleri), başlık sırası h1/h2/h3, görsellerde `alt`, düğmeler `<a>`/`<button>`. `lang="tr"`.
- Renkler, çizgi kalınlıkları, köşe yarıçapları (en fazla 4 px), boşluklar tokens.js/web.js ile aynı. CSS değişkenleri kullan.
- Fontlar: indirme yok, sistem yığını: başlık `Bahnschrift, "DIN Alternate", "Barlow", "Arial Narrow", sans-serif`; gövde `"Segoe UI", system-ui, -apple-system, sans-serif`; veri `Consolas, "SF Mono", Menlo, monospace`.
- İkonlar (telefon, döndürme, konum, indirme, kişi): icons.js'teki aynı şekiller satır içi SVG, 1.5 px çizgi.
- Bağlantılar sayfa içi çapalara gitsin (`#bolumler`, `#yol-bulma`, `#sonuc`, `#hekimler`, `#iletisim`); "Randevu Al", "Al →" gibi gerçek işlevi olmayanlar da çapa (`#bolumler` vb.), sahte form/sayfa ekleme.
- Tablo filtresi: Tümü/Z/K1/K2/K3 sekmeleri `<button aria-pressed>`; tıklanınca satırları kat koduna göre gizle/göster. JS yoksa tüm satırlar görünür.

## 3D (giriş bölümü)
- Varsayılan (JS yok ya da `file://` ile açılmış ya da WebGL yok): `bina-kesit.png` görseli + sağdaki 4 kat etiketi + JSON koordinatlarından gelen leader çizgileri (SVG), tasarımdaki gibi. Bu hâl tasarımla birebir aynı görünmeli.
- `js/bina3d.js` WebGL varsa ve model yüklenirse görselin yerine aynı kutuda Three.js sahnesi açar: `bina.glb`, ortografik kamera, PNG ile aynı izometrik açı ve ölçekte (kullanıcı fark etmeden geçiş), şeffaf arka plan, yumuşak ışık (Hemisphere + Directional), OrbitControls ile yalnız yatay döndürme (sürükleme), zoom/pan kapalı, otomatik dönme yok. Leader çizgileri her karede ilgili katın sağ ön köşesinin ekrana izdüşümünden etiketlere çizilir. Model yüklenemezse sessizce PNG'de kal. `prefers-reduced-motion` önemli değil (otomatik hareket yok).
- Kenar çizgisi hissi için `EdgesGeometry` ile ince mürekkep çizgileri (`#1C1F1E`, düşük opaklık) eklenebilir; render'daki maket görünümüne yaklaştır.

## Telefon görünümü (responsive)
Masaüstünde 1440 tasarımı birebir (kapsayıcı 1280, kenar 80). 1440'tan dar ekranlarda akışkan. ≤ 900 px: tek sütun; giriş görselindeki kat etiketleri görselin altına 2×2 liste; tablolar yatay kaydırmalı sarmal (`overflow-x:auto`) ya da satırı kart değil alt alta satır olarak; hekim satırında gün kutucukları alta iner; alt bilgi sütunları alt alta. ≤ 640 px: kenar 20 px, başlıklar küçülür, menü bağlantıları gizlenip yerine basit "Menü" `<details>` açılır listesi (süs yok). Yatay taşma olmamalı (390 px genişlikte kontrol edeceğim).

## Kurallar
- Komut çalıştırma, yalnız dosya düzenle; tarayıcıda testleri ben yapacağım.
- `assets/` ve `tasarim/` içine yazma. Yeni bağımlılık, yazı tipi dosyası, CDN yok.
- Kod okunur, Türkçe yorum az ve gerektiği yerde.

## Bitiş ölçütü
`index.html` yerel sunucuda (http) açıldığında 1440 genişlikte `tasarim/web-anasayfa.png` ile bölüm bölüm aynı görünür (metin, sıra, hizalar, renkler); bina modeli sürüklenince döner ve etiket çizgileri katları izler; `file://` ile açıldığında PNG hâli düzgün görünür; 390 px genişlikte yatay taşma yok ve her şey okunur; konsolda hata yok.
