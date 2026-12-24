# Akıllı Klinik

Muratpaşa'daki örnek bir kliniğin web sitesi. Web Tasarımının Temelleri final projesi: Grafik Animasyon dersinde yapılan arayüz tasarımının çalışan, iki dilli ve telefondan masaüstüne uyumlu hâli.

**Canlı site:** https://sushikiddo.github.io/web-tasarim-klinik/ (İngilizce: `/en/`)

**Tanıtım videosu:** https://youtu.be/uYLzdh-ArbQ

## Neler var

- Ana sayfa, Kardiyoloji, İletişim ve 404 sayfaları; her biri Türkçe ve İngilizce
- Döndürülebilir 3D bina modeli, kata göre bölüm filtresi, form doğrulaması
- 390 / 768 / 1440 px görünümleri, klavye ile gezinme, hareket azaltma desteği
- Sayfa başına başlık ve açıklama, Open Graph, `sitemap.xml`, `robots.txt`, `llms.txt`, JSON-LD

Klinik, kişiler ve veriler örnektir; formlar gerçek gönderim yapmaz.

## Teknolojiler

HTML, CSS, JavaScript ve [Three.js](https://threejs.org). Sayfalar bağımlılığı olmayan küçük bir Node betiğiyle (`build.js`) üretilir.

| Klasör | İçerik |
|---|---|
| `src/components/` | Header, footer, düğme, form alanı gibi ortak parçalar |
| `src/pages/` | Sayfa şablonları |
| `src/i18n/` | Türkçe ve İngilizce metinler |
| `src/styles/` | Stiller; renk, font ve ölçüler `tokens.css` içinde |
| `src/site.config.js` | Yayın adresi |
| `assets/` | Görseller, 3D model, yazı tipleri |

## Kurulum

Node.js 18 ya da üstü gerekir; kurulacak paket yoktur.

```bash
npm run build
```

```bash
python3 -m http.server 8000 -d dist
```

Sonra `http://localhost:8000` adresini açın. `main` dalına yapılan her push siteyi otomatik yayımlar.

## Kaynaklar ve lisanslar

- Tasarım, 3D bina modeli ve görseller: proje için üretildi
- Yedek yazı tipleri: Barlow, Selawik, Inconsolata (SIL OFL, `assets/fonts/`)
- Three.js (MIT, `assets/vendor/three/LICENSE`)
