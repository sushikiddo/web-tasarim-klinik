'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = __dirname;
const SRC_DIR = path.join(ROOT, 'src');
const DIST_DIR = path.join(ROOT, 'dist');
const ASSETS_DIR = path.join(ROOT, 'assets');

const tr = require('./src/i18n/tr');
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
  writePage('index.html', renderHomePage({ t: tr, basePath: '' }));

  // 2. Aşama: Kardiyoloji, İletişim ve 404
  writePage('kardiyoloji/index.html', renderCardiologyPage({ t: tr, basePath: '../' }));
  writePage('iletisim/index.html', renderContactPage({ t: tr, basePath: '../' }));
  writePage('404.html', renderNotFoundPage({ t: tr, basePath: '' }));

  console.log('Derleme tamamlandı: dist/index.html, dist/kardiyoloji/index.html, dist/iletisim/index.html, dist/404.html');
}

build();
