'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = __dirname;
const SRC_DIR = path.join(ROOT, 'src');
const DIST_DIR = path.join(ROOT, 'dist');
const ASSETS_DIR = path.join(ROOT, 'assets');

const tr = require('./src/i18n/tr');
const en = require('./src/i18n/en');
const { ROUTES, absoluteUrl } = require('./src/site.config');
const renderHomePage = require('./src/pages/home');
const renderCardiologyPage = require('./src/pages/cardiology');
const renderContactPage = require('./src/pages/contact');
const renderNotFoundPage = require('./src/pages/notFound');

// dist/ içine kopyalanmayacak kaynak/kullanılmayan büyük dosyalar
const EXCLUDED_ASSET_FILES = new Set([
  '3d/bina-kesit.png',
  '3d/kat-2-rota.png',
  '3d/kat-2-rota-mobil.png',
  '3d/bina-kesit.json',
  'img/mobil-ekran.jpg',
]);

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function copyDirRecursive(src, dest, { rootDir = src, excludeSet = null } = {}) {
  if (!fs.existsSync(src)) return;
  ensureDir(dest);
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (entry.name === '.DS_Store') continue;
    const srcPath = path.join(src, entry.name);
    const relPath = path.relative(rootDir, srcPath).split(path.sep).join('/');
    if (excludeSet && excludeSet.has(relPath)) continue;
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath, { rootDir, excludeSet });
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function writeFile(relPath, content) {
  const outPath = path.join(DIST_DIR, relPath);
  ensureDir(path.dirname(outPath));
  fs.writeFileSync(outPath, content, 'utf8');
}

function buildSitemapXml() {
  const routeKeys = Object.keys(ROUTES);
  const entries = [];

  for (const key of routeKeys) {
    const trUrl = absoluteUrl(ROUTES[key].tr);
    const enUrl = absoluteUrl(ROUTES[key].en);
    const alternates = [
      `    <xhtml:link rel="alternate" hreflang="tr" href="${trUrl}" />`,
      `    <xhtml:link rel="alternate" hreflang="en" href="${enUrl}" />`,
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${trUrl}" />`,
    ].join('\n');

    entries.push(`  <url>\n    <loc>${trUrl}</loc>\n${alternates}\n  </url>`);
    entries.push(`  <url>\n    <loc>${enUrl}</loc>\n${alternates}\n  </url>`);
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>
`;
}

function buildRobotsTxt() {
  return `User-agent: *
Allow: /

Sitemap: ${absoluteUrl('sitemap.xml')}
`;
}

function buildLlmsTxt() {
  const trDepts = tr.today.rows
    .map((r) => `- ${r.dept} (${r.floor}, Oda ${r.room}): ${r.doctor}, ${r.hours}`)
    .join('\n');

  return `# ${tr.site.name}

> ${tr.site.name}, Muratpaşa / Antalya'da tek binada 4 kat ve 9 bölümden oluşan poliklinik modelidir. Okul projesi için hazırlanmış örnek veriler içerir. ${tr.site.emergencyNote}

## Türkçe Sayfalar
- [Ana Sayfa](${absoluteUrl(ROUTES.home.tr)}): 9 bölüm, 4 kat bina kesiti, bugünkü çalışma saatleri, bina içi yol bulma, örnek tahlil sonuç belgesi, hekim listesi ve ulaşım krokisi.
- [Kardiyoloji · K2 · Oda 204](${absoluteUrl(ROUTES.cardiology.tr)}): Belirtiler, muayene/EKG/efor işlemleri, Uzm. Dr. Mehmet Özkan haftalık saatleri, muayene hazırlığı, 2. kat yol tarifi ve randevu formu.
- [İletişim ve Ulaşım](${absoluteUrl(ROUTES.contact.tr)}): Adres, telefon, çalışma saatleri, otopark, toplu taşıma, konum krokisi, yazışma formu ve sık sorulan sorular.

## English Pages
- [Home](${absoluteUrl(ROUTES.home.en)}): 9 departments, 4-floor building cutaway, today's hours, indoor wayfinding, sample lab report, doctors directory, and location map.
- [Cardiology · K2 · Room 204](${absoluteUrl(ROUTES.cardiology.en)}): Symptoms, consultations/ECG/stress test, Dr. Mehmet Özkan weekly schedule, visit prep, Floor 2 directions, and appointment form.
- [Contact & Directions](${absoluteUrl(ROUTES.contact.en)}): Address, phone, opening hours, parking, public transit, location map, contact form, and FAQ.

## Kat ve Bölüm Rehberi / Floor Directory
- Z (Zemin / Ground): ${tr.floors.Z.legend}
- K1 (1. Kat / Floor 1): ${tr.floors.K1.legend}
- K2 (2. Kat / Floor 2): ${tr.floors.K2.legend}
- K3 (3. Kat / Floor 3): ${tr.floors.K3.legend}

## Bölümler ve Hekimler
${trDepts}

## Temel Bilgiler / Clinic Facts
- Adres / Address: ${tr.site.address}
- Telefon / Phone: ${tr.site.phone}
- E-posta / Email: ${tr.site.email}
- Saatler / Hours: Pzt–Cum (Mon–Fri) 08:00–20:00 · Cmt (Sat) 09:00–14:00 · Pazar (Sun) Kapalı / Closed
- Kan Alma / Blood Draw (Z04): 08:00–11:00
- Otopark / Parking: Bina arkasında, arka sokaktan giriş; ilk 2 saat ücretsiz.
- Acil Durum / Emergency: ${tr.site.emergencyNote}
`;
}

function build() {
  fs.rmSync(DIST_DIR, { recursive: true, force: true });
  ensureDir(DIST_DIR);

  // Statik kaynakları kopyala (kullanılmayan kaynak PNG/JPG/JSON dosyaları hariç)
  copyDirRecursive(path.join(SRC_DIR, 'styles'), path.join(DIST_DIR, 'styles'));
  copyDirRecursive(path.join(SRC_DIR, 'scripts'), path.join(DIST_DIR, 'scripts'));
  copyDirRecursive(ASSETS_DIR, path.join(DIST_DIR, 'assets'), {
    rootDir: ASSETS_DIR,
    excludeSet: EXCLUDED_ASSET_FILES,
  });

  // Türkçe sayfalar
  writeFile('index.html', renderHomePage({ t: tr, basePath: '', langSwitchHref: 'en/' }));
  writeFile(
    'kardiyoloji/index.html',
    renderCardiologyPage({ t: tr, basePath: '../', langSwitchHref: '../en/cardiology/' })
  );
  writeFile(
    'iletisim/index.html',
    renderContactPage({ t: tr, basePath: '../', langSwitchHref: '../en/contact/' })
  );
  writeFile(
    '404.html',
    renderNotFoundPage({ t: tr, basePath: '', langSwitchHref: 'en/404.html', isRoot404: true })
  );

  // İngilizce sayfalar (/en/, /en/cardiology/, /en/contact/, /en/404.html)
  writeFile('en/index.html', renderHomePage({ t: en, basePath: '../', langSwitchHref: '../' }));
  writeFile(
    'en/cardiology/index.html',
    renderCardiologyPage({ t: en, basePath: '../../', langSwitchHref: '../../kardiyoloji/' })
  );
  writeFile(
    'en/contact/index.html',
    renderContactPage({ t: en, basePath: '../../', langSwitchHref: '../../iletisim/' })
  );
  writeFile(
    'en/404.html',
    renderNotFoundPage({ t: en, basePath: '../', langSwitchHref: '../404.html', isRoot404: false })
  );

  // SEO / GEO dosyaları
  writeFile('sitemap.xml', buildSitemapXml());
  writeFile('robots.txt', buildRobotsTxt());
  writeFile('llms.txt', buildLlmsTxt());

  console.log(
    'Derleme tamamlandı: TR/EN sayfalar, sitemap.xml, robots.txt ve llms.txt üretildi.'
  );
}

build();
