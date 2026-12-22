'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = __dirname;
const SRC_DIR = path.join(ROOT, 'src');
const DIST_DIR = path.join(ROOT, 'dist');
const ASSETS_DIR = path.join(ROOT, 'assets');

const tr = require('./src/i18n/tr');
const en = require('./src/i18n/en');
const renderHomePage = require('./src/pages/home');
const renderCardiologyPage = require('./src/pages/cardiology');
const renderContactPage = require('./src/pages/contact');
const renderNotFoundPage = require('./src/pages/notFound');

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function copyDirRecursive(src, dest) {
  if (!fs.existsSync(src)) return;
  ensureDir(dest);
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (entry.name === '.DS_Store') continue;
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function writePage(relPath, html) {
  const outPath = path.join(DIST_DIR, relPath);
  ensureDir(path.dirname(outPath));
  fs.writeFileSync(outPath, html, 'utf8');
}

function build() {
  fs.rmSync(DIST_DIR, { recursive: true, force: true });
  ensureDir(DIST_DIR);

  // Statik kaynakları kopyala
  copyDirRecursive(path.join(SRC_DIR, 'styles'), path.join(DIST_DIR, 'styles'));
  copyDirRecursive(path.join(SRC_DIR, 'scripts'), path.join(DIST_DIR, 'scripts'));
  copyDirRecursive(ASSETS_DIR, path.join(DIST_DIR, 'assets'));

  // 1. Aşama: Türkçe ana sayfa
  writePage('index.html', renderHomePage({ t: tr, basePath: '', langSwitchHref: 'en/' }));

  // 2. Aşama: Kardiyoloji, İletişim ve 404 (TR)
  writePage('kardiyoloji/index.html', renderCardiologyPage({ t: tr, basePath: '../', langSwitchHref: '../en/cardiology/' }));
  writePage('iletisim/index.html', renderContactPage({ t: tr, basePath: '../', langSwitchHref: '../en/contact/' }));
  writePage('404.html', renderNotFoundPage({ t: tr, basePath: '', langSwitchHref: 'en/404.html', isRoot404: true }));

  // 3. Aşama: İngilizce sürüm (/en/, /en/cardiology/, /en/contact/, /en/404.html)
  writePage('en/index.html', renderHomePage({ t: en, basePath: '../', langSwitchHref: '../' }));
  writePage('en/cardiology/index.html', renderCardiologyPage({ t: en, basePath: '../../', langSwitchHref: '../../kardiyoloji/' }));
  writePage('en/contact/index.html', renderContactPage({ t: en, basePath: '../../', langSwitchHref: '../../iletisim/' }));
  writePage('en/404.html', renderNotFoundPage({ t: en, basePath: '../', langSwitchHref: '../404.html', isRoot404: false }));

  console.log(
    'Derleme tamamlandı: TR (index.html, kardiyoloji/, iletisim/, 404.html) ve EN (en/, en/cardiology/, en/contact/, en/404.html)'
  );
}

build();
