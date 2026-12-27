// Tanitim videosu: dist/ sitesini gorunmeyen Chrome'da kare kare gezer, seslerle birlestirir (ek paket yok).
// node cek.mjs <proje koku> <cikti.mp4> [sahne ...]     (ses/<id>.mp3 bu klasorde olmali)
import { spawn, spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, existsSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const BURASI = dirname(fileURLToPath(import.meta.url));
const [KOK, HEDEF, ...SECILI] = process.argv.slice(2);
const FPS = 30, ON = 0.2, SON = 0.6, PORT = 8765, TABAN = `http://127.0.0.1:${PORT}`, SITE = '/web-tasarim-klinik/';
const GECICI = mkdtempSync(join(tmpdir(), 'cek-'));
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
const ANLATIM = JSON.parse(readFileSync(join(BURASI, 'anlatim.json'), 'utf8')).filter((s) => !SECILI.length || SECILI.includes(s.id));

// ---- yerel sunucu
const TUR = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary' };
const YARDIMCI = {};
createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0].split('#')[0]);
  if (YARDIMCI[p]) { r.writeHead(200, { 'content-type': TUR['.html'] }); return r.end(YARDIMCI[p]); }
  let f = p.startsWith(SITE) ? join(KOK, 'dist', p.slice(SITE.length)) : p.startsWith('/_g/') ? join(GECICI, p.slice(4)) : join(KOK, p);
  if (p.endsWith('/')) f = join(f, 'index.html');
  let kod = 200;
  if (!existsSync(f)) { f = join(KOK, 'dist', '404.html'); kod = 404; }
  r.writeHead(kod, { 'content-type': TUR[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f));
}).listen(PORT);

// ---- Chrome (DevTools)
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--remote-debugging-port=9333', `--user-data-dir=${join(GECICI, 'profil')}`, '--use-angle=d3d11', '--enable-unsafe-swiftshader', '--hide-scrollbars', '--no-first-run', '--lang=tr-TR', 'about:blank'], { stdio: 'ignore' });
let hedefler;
for (let i = 0; i < 100 && !hedefler; i++) { await bekle(200); hedefler = await fetch('http://127.0.0.1:9333/json/list').then((x) => x.json()).then((l) => l.find((t) => t.type === 'page')).catch(() => null); }
const ws = new WebSocket(hedefler.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let sira = 0; const bekleyen = new Map();
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); const b = bekleyen.get(m.id); if (b) { bekleyen.delete(m.id); m.error ? b[1](new Error(m.error.message)) : b[0](m.result); } });
const cdp = (method, params = {}) => new Promise((a, b) => { bekleyen.set(++sira, [a, b]); ws.send(JSON.stringify({ id: sira, method, params })); });
const js = async (kod) => { const r = await cdp('Runtime.evaluate', { expression: kod, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description + ' <- ' + kod.slice(0, 120)); return r.result.value; };
await cdp('Page.enable');
// Alan adiyla acilan sayfalar (404 stil yolunu alan adina gore secer) da yerel dist/ klasorunden gelir
await cdp('Fetch.enable', { patterns: [{ urlPattern: 'https://sushikiddo.github.io/*' }] });
ws.addEventListener('message', async (e) => {
  const m = JSON.parse(e.data); if (m.method !== 'Fetch.requestPaused') return;
  const r = await fetch(TABAN + new URL(m.params.request.url).pathname);
  await cdp('Fetch.fulfillRequest', { requestId: m.params.requestId, responseCode: r.status, responseHeaders: [{ name: 'content-type', value: r.headers.get('content-type') }], body: Buffer.from(await r.arrayBuffer()).toString('base64') });
});
// Sayfa saati: __saat() sonrasi 3B dongusu ve CSS gecisleri gercek zamanla degil, kare basina __adim ile ilerler
await cdp('Page.addScriptToEvaluateOnNewDocument', { source: `(()=>{let T=null,q=[],no=1e6;const simdi=performance.now.bind(performance),raf=requestAnimationFrame.bind(window),caf=cancelAnimationFrame.bind(window),bas=new WeakSet();
  performance.now=()=>T??simdi();window.requestAnimationFrame=f=>{if(T===null)return raf(f);q.push([++no,f]);return no};window.cancelAnimationFrame=i=>{q=q.filter(x=>x[0]!==i);caf(i)};
  window.__saat=()=>{T=simdi()};
  window.__adim=ms=>{if(T===null)return;T+=ms;const l=q;q=[];l.forEach(x=>x[1](T));
    for(const a of document.getAnimations()){if(!bas.has(a)){bas.add(a);a.pause();a.currentTime=0;continue}a.currentTime+=ms;if(a.currentTime>=a.effect.getComputedTiming().endTime)a.finish()}};})()` });
const ekran = () => cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 810, deviceScaleFactor: 4 / 3, mobile: false });
await ekran();

// ---- sayfa yardimcilari
const Q = JSON.stringify;
const GORUNEN = `window.__v=(s,d=document)=>[...d.querySelectorAll(s)].find(e=>e.getClientRects().length)||d.querySelector(s);`;
let imlec = [1100, 500];
async function git(yol, { adres = true } = {}) {
  await cdp('Page.navigate', { url: yol.startsWith('http') ? yol : TABAN + yol });
  for (let i = 0; i < 100; i++) { await bekle(100); if (await js('document.readyState==="complete"').catch(() => false)) break; }
  await hazirla(adres);
}
async function hazirla(adres = true) {
  await js(`(async()=>{${GORUNEN}
    document.documentElement.style.scrollBehavior='auto';
    document.querySelectorAll('img[loading=lazy]').forEach(i=>i.loading='eager');
    await document.fonts.ready;
    await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));
    const c=document.createElement('div'); c.id='__c';
    c.innerHTML='<svg width="22" height="30" viewBox="0 0 22 30"><path d="M2 2v22l6-5 4 9 4-2-4-9h8z" fill="#fff" stroke="#111" stroke-width="1.6"/></svg>';
    c.style.cssText='position:fixed;z-index:2147483647;pointer-events:none;left:${imlec[0]}px;top:${imlec[1]}px';
    document.body.append(c);
    if(${adres} && location.pathname.startsWith(${Q(SITE)})){const a=document.createElement('div');a.textContent='sushikiddo.github.io'+location.pathname;
      a.style.cssText='position:fixed;z-index:2147483646;right:16px;bottom:14px;padding:6px 14px;border-radius:20px;background:#111c;color:#fff;font:14px Consolas,monospace';document.body.append(a);}
  })()`);
  await bekle(250);
}

// ---- kare akisi
const sessiz = join(GECICI, 'goruntu.mp4');
const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'fast', '-crf', '19', '-pix_fmt', 'yuv420p', sessiz], { stdio: ['pipe', 'inherit', 'inherit'] });
let N = 0, n = 0;
async function kare() {
  await js(`window.__adim?.(${1000 / FPS})`);
  const { data } = await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 93 });
  if (!ff.stdin.write(Buffer.from(data, 'base64'))) await new Promise((r) => ff.stdin.once('drain', r));
  n++;
}
const yumusak = (p) => p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
async function surec(son, adim) {            // sahnenin "son" oranina kadar kare uretir
  const bas = n, bitis = Math.min(N, Math.round(son * N)), adet = bitis - bas;
  for (let i = 1; i <= adet; i++) { if (adim) await adim(yumusak(i / adet), i / adet); await kare(); }
}
const bekleKare = (son) => surec(son);
async function kaydir(hedef, son, pay = 70) {
  const y0 = await js('scrollY');
  const y1 = typeof hedef === 'number' ? hedef : await js(`Math.max(0,Math.min(document.documentElement.scrollHeight-innerHeight, document.querySelector(${Q(hedef)}).getBoundingClientRect().top+scrollY-${pay}))`);
  await surec(son, (p) => js(`scrollTo(0,${y0 + (y1 - y0) * p})`));
}
const fare = (type, x, y, extra = {}) => cdp('Input.dispatchMouseEvent', { type, x, y, ...extra });
async function gotur(x, y, son, ek = {}) {
  const [x0, y0] = imlec;
  await surec(son, async (p) => { imlec = [x0 + (x - x0) * p, y0 + (y - y0) * p]; await js(`__c.style.left='${imlec[0]}px';__c.style.top='${imlec[1]}px'`); await fare('mouseMoved', ...imlec, ek); });
}
const merkez = (s) => js(`(()=>{const r=__v(${Q(s)}).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()`);
async function uzerine(s, son) { await gotur(...(await merkez(s)), son); }
async function tikla(s, son) {
  await uzerine(s, son);
  await fare('mousePressed', ...imlec, { button: 'left', clickCount: 1 });
  await fare('mouseReleased', ...imlec, { button: 'left', clickCount: 1 });
}
async function yaz(s, metin, son) {
  await surec(son, (_, p) => js(`(()=>{const e=__v(${Q(s)});e.value=${Q(metin)}.slice(0,${Math.ceil(metin.length * p)});e.dispatchEvent(new Event('input',{bubbles:true}))})()`));
}
const sec = (s) => js(`(()=>{const e=__v(${Q(s)});if(e.type==='checkbox'){if(!e.checked)e.click()}else{e.selectedIndex=1;e.dispatchEvent(new Event('change',{bubbles:true}))}})()`);

// ---- yardimci sayfalar
const STIL = `<meta charset="utf-8"><style>*{box-sizing:border-box;margin:0}body{width:1440px;height:810px;overflow:hidden;background:#12372A;color:#FBF3EF;font:16px Bahnschrift,Segoe UI,sans-serif}h3{font-size:22px;font-weight:600}pre{font:14px/1.55 Consolas,monospace;background:#0A1F17;padding:18px;border-radius:8px}</style>`;
async function tamSayfa(yol, ad) {
  await git(yol, { adres: false }); await js('__c.remove()');
  const h = await js('document.documentElement.scrollHeight');
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: h, deviceScaleFactor: 1, mobile: false });
  await bekle(600);
  await js(`document.querySelectorAll('.route-cover').forEach((e) => e.remove())`);   // yol, ciziminin son haliyle
  writeFileSync(join(GECICI, ad), Buffer.from((await cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
  await ekran();
}
async function telefonGoruntusu(url, ad) {
  await cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await git(url, { adres: false }); await js('__c.remove()'); await bekle(1200);
  writeFileSync(join(GECICI, ad), Buffer.from((await cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
  await ekran();
}
async function karsilastir(tasarim, goruntu, baslik, son) {
  YARDIMCI['/_k'] = `${STIL}<style>.k{position:absolute;top:54px;width:690px;height:756px;overflow:hidden}.k img{width:100%;display:block}h3{position:absolute;top:14px}</style>
    <h3 style="left:20px">PSD tasarımı · ${baslik}</h3><h3 style="left:730px">Canlı site · ${baslik}</h3>
    <div class="k" style="left:20px"><img src="/tasarim/son/${tasarim}"></div><div class="k" style="left:730px"><img src="/_g/${goruntu}"></div>`;
  await git('/_k'); await js('__c.remove()');
  const bas = n, adet = Math.round(son * N) - bas;
  await bekleKare((bas + adet * 0.15) / N);
  await surec((bas + adet * 0.95) / N, (p) => js(`document.querySelectorAll('.k img').forEach(i=>i.style.transform='translateY('+(-${p}*Math.max(0,i.offsetHeight-756))+'px)')`));
  await bekleKare(son);
}

// ---- sahneler (sayilar: sahne suresinin orani)
const F = 'iletisim';
const SAHNE = {
  async giris() {
    await git(SITE); await bekleKare(0.55); await gotur(900, 420, 0.75); await kaydir(260, 0.9); await kaydir(0, 1);
  },
  async ana_ust() {
    await git(SITE); const K2 = '.floor-rail-item:nth-child(2) .floor-rail-btn';
    await fare('mouseMoved', ...(await merkez('#bina-model-box')));
    for (let i = 0; i < 80; i++) { if (await js('!!document.querySelector(".hero-model-box.is-3d-ready")')) break; await bekle(150); }
    await bekle(1000); await js('__saat()');
    await bekleKare(0.18); await uzerine('.floor-rail-item:nth-child(1) .floor-rail-btn', 0.23); await uzerine('.floor-rail-item:nth-child(4) .floor-rail-btn', 0.33);
    await tikla(K2, 0.4); await bekleKare(0.52); await tikla(K2, 0.54); await bekleKare(0.59);
    await uzerine('#bina-model-box', 0.64);
    const [x, y] = imlec;
    await fare('mousePressed', x, y, { button: 'left', clickCount: 1 });
    await gotur(x + 220, y, 0.76, { button: 'left', buttons: 1 });
    await gotur(x - 200, y + 20, 0.9, { button: 'left', buttons: 1 });
    await gotur(x, y, 0.97, { button: 'left', buttons: 1 });
    await fare('mouseReleased', ...imlec, { button: 'left', clickCount: 1 });
    await bekleKare(1);
  },
  async bolumler() {
    await git(SITE);
    await tikla('#bolumler-trigger', 0.12); await bekleKare(0.27); await tikla('#bolumler-trigger', 0.3);
    await kaydir('#bolumler', 0.4);
    await tikla('.floor-filter [data-floor="K2"]', 0.5); await bekleKare(0.62); await kaydir((await js('scrollY')) + 330, 0.75);
    await kaydir('#bolumler', 0.82); await tikla('.floor-filter [data-floor="all"]', 0.9); await uzerine('.floor-filter [data-floor="K1"]', 0.95); await bekleKare(1);
  },
  async ana_alt() {
    await git(SITE); await js(`scrollTo(0,document.querySelector('#yol-bulma').offsetTop-720)`);
    for (let i = 0; i < 40; i++) { if (await js('!!document.querySelector("#yol-bulma .route-cover")')) break; await bekle(150); }
    await js('__saat()'); await bekleKare(0.04); await kaydir('#yol-bulma', 0.17); await bekleKare(0.42);
    await kaydir('#sonuc', 0.5); await bekleKare(0.57); await kaydir('#hekimler', 0.63); await bekleKare(0.68);
    await kaydir('#mobil', 0.74); await bekleKare(0.78); await kaydir('#iletisim', 0.85); await bekleKare(0.9); await kaydir(await js('document.documentElement.scrollHeight-innerHeight'), 1);
  },
  async kardiyoloji() {
    await git(SITE + 'kardiyoloji/'); await bekleKare(0.16);
    for (const [s, a, b] of [['#ne-zaman-gelinir', 0.23, 0.3], ['#islemler', 0.37, 0.43], ['#hekim', 0.5, 0.57], ['#hazirlik', 0.63, 0.69], ['#yol-tarifi', 0.76, 0.84], ['#randevu', 0.92, 1]]) { await kaydir(s, a); await bekleKare(b); }
  },
  async iletisim() {
    await git(SITE + F + '/'); await bekleKare(0.08); await kaydir('#saatler', 0.14); await bekleKare(0.2);
    await kaydir('#bize-yazin', 0.26);
    await tikla('.btn--submit-contact', 0.33); await kaydir('#bize-yazin', 0.36); await bekleKare(0.45);
    await yaz('#iletisim-ad', 'Ayşe Kaya', 0.52); await yaz('#iletisim-telefon', '0 (555) 123 45 67', 0.58);
    await sec('#iletisim-konu'); await yaz('#iletisim-mesaj', 'Randevu saatimi değiştirmek istiyorum.', 0.65); await sec('#iletisim-kvkk');
    await bekleKare(0.68); await tikla('.btn--submit-contact', 0.73); await bekleKare(0.76); await kaydir('#bize-yazin', 0.79); await bekleKare(0.86);
    await kaydir('#sss', 0.93); await bekleKare(1);
  },
  async dil() {
    await git('https://sushikiddo.github.io' + SITE + 'olmayan-sayfa'); await bekle(1500); await bekleKare(0.3);   // 404 stil yolunu alan adina gore secer
    await git(SITE + 'en/'); await bekleKare(0.43); await git(SITE + 'en/cardiology/'); await bekleKare(0.55);
    await git(SITE + F + '/'); await bekleKare(0.64);
    await tikla('.lang-switch__item[hreflang="en"]', 0.76); await bekle(800); await hazirla(); await bekleKare(1);
  },
  async karsilastirma() {
    await tamSayfa(SITE, 'ana.png'); await tamSayfa(SITE + 'kardiyoloji/', 'kar.png'); await tamSayfa(SITE + F + '/', 'ile.png');
    await karsilastir('web-anasayfa.jpg', 'ana.png', 'Ana sayfa', 0.5);
    await karsilastir('web-icsayfa1.jpg', 'kar.png', 'Kardiyoloji', 0.76);
    await karsilastir('web-icsayfa2.jpg', 'ile.png', 'İletişim', 1);
  },
  async mobil() {
    YARDIMCI['/_m'] = `${STIL}<style>.t{position:absolute;top:66px;width:390px;height:844px;transform:scale(.855);transform-origin:top left;border:0;border-radius:18px;background:#fff;outline:10px solid #000}h3{position:absolute;top:18px}</style>
      <h3 id="tb" style="left:250px">Mobil tasarım</h3><h3 style="left:860px">Site · 390 px telefon</h3>
      <img class="t" id="t" src="/tasarim/son/mobil-ekran1.jpg" style="left:250px"><iframe class="t" id="s" style="left:860px" src="${SITE}"></iframe>`;
    await git('/_m'); await js('__c.remove()'); await bekle(1500);
    const D = `s.contentDocument`, W = `s.contentWindow`;
    const sayfa = async (yol) => { await js(`new Promise(r=>{s.onload=()=>r();s.src=${Q(SITE)}+${Q(yol)}})`); await js(`(async()=>{${D}.documentElement.style.scrollBehavior='auto';await ${D}.fonts.ready})()`); };
    const in_ = async (hedef, son) => { const y0 = await js(`${W}.scrollY`); const y1 = typeof hedef === 'number' ? hedef : await js(`${D}.querySelector(${Q(hedef)}).getBoundingClientRect().top+${W}.scrollY-60`); await surec(son, (p) => js(`${W}.scrollTo(0,${y0 + (y1 - y0) * p})`)); };
    await js(`${D}.documentElement.style.scrollBehavior='auto'`);
    await bekleKare(0.12); await in_(1500, 0.28); await in_(0, 0.34);
    await js(`t.src='/tasarim/son/mobil-ekran2.jpg'; __v('[data-mobile-menu-open]',${D}).click()`); await bekleKare(0.5);
    await js(`__v('[data-mobile-menu-close]',${D}).click()`); await bekleKare(0.54);
    await js(`t.src='/tasarim/son/mobil-ekran3.jpg'`); await sayfa('kardiyoloji/'); await in_('#randevu', 0.57); await in_(await js(`${W}.scrollY+420`), 0.65);
    await js(`t.style.display='none';tb.style.display='none'`); await sayfa('iletisim/'); await in_('#bize-yazin', 0.75);
    const boyut = (baslik, g, y, o) => js(`document.querySelectorAll('h3')[1].textContent=${Q(baslik)};document.querySelectorAll('h3')[1].style.left='${(1440 - g * o) / 2}px';Object.assign(s.style,{width:'${g}px',height:'${y}px',transform:'scale(${o})',left:'${(1440 - g * o) / 2}px'})`);
    await boyut('Site · 768 px tablet', 768, 1024, 0.7); await sayfa(''); await bekleKare(0.8); await in_('.dept-table', 0.88);
    await boyut('Site · 1440 px masaüstü', 1440, 850, 0.84); await js(`${W}.scrollTo(0,0)`); await bekleKare(0.91); await in_('.dept-table', 1);
  },
  async mobil_dil() {
    await telefonGoruntusu('https://sushikiddo.github.io' + SITE + 'olmayan-sayfa', 'm404.png');
    YARDIMCI['/_d'] = `${STIL}<style>#s,#g{position:absolute;top:66px;left:850px;width:390px;height:844px;transform:scale(.855);transform-origin:top left;border:0;border-radius:18px;background:#fff;outline:10px solid #000}h3{position:absolute;top:18px;left:850px}div{position:absolute;left:120px;top:300px;width:600px}h1{font-size:46px;margin-bottom:16px}p{font-size:22px;color:#B7CBBF}</style>
      <h3>Site · 390 px telefon</h3><div><h1 id="b"></h1><p id="a"></p></div><iframe id="s"></iframe><img id="g" src="/_g/m404.png" hidden>`;
    await git('/_d'); await js('__c.remove()');
    const D = 's.contentDocument', W = 's.contentWindow';
    const yaziyla = (b, a) => js(`b.textContent=${Q(b)};a.textContent=${Q(a)}`);
    const hazir = () => js(`(async()=>{${D}.documentElement.style.scrollBehavior='auto';await ${D}.fonts.ready})()`);
    const ac = async (yol) => { await js(`new Promise(r=>{s.onload=()=>r();s.src=${Q(SITE)}+${Q(yol)}})`); await hazir(); };
    const in_ = async (hedef, son) => { const y0 = await js(`${W}.scrollY`); const y1 = typeof hedef === 'number' ? hedef : await js(`${D}.querySelector(${Q(hedef)}).getBoundingClientRect().top+${W}.scrollY-80`); await surec(son, (p) => js(`${W}.scrollTo(0,${y0 + (y1 - y0) * p})`)); };
    await ac('iletisim/'); await yaziyla('Dil değiştirme', 'İletişim → Contact'); await bekleKare(0.1);
    await js(`new Promise(r=>{s.onload=()=>r();__v('.lang-switch__item[hreflang="en"]',${D}).click()})`); await hazir(); await bekleKare(0.2);
    await ac('en/'); await yaziyla('İngilizce ana sayfa', '/en/'); await bekleKare(0.25); await in_('.dept-table', 0.31); await bekleKare(0.36);
    await ac('en/cardiology/'); await yaziyla('İngilizce Kardiyoloji', '/en/cardiology/'); await in_('.proc-table', 0.45); await bekleKare(0.58); await in_('.schedule-table', 0.65); await bekleKare(0.74);
    await js(`s.hidden=true;s.style.display='none';g.hidden=false`); await yaziyla('404 sayfası', 'Olmayan bir adres'); await bekleKare(1);
  },
  async kod() {
    const tokens = readFileSync(join(KOK, 'src/styles/tokens.css'), 'utf8').split('\n').slice(0, 30).join('\n').replace(/</g, '&lt;');
    YARDIMCI['/_c'] = `${STIL}<style>section{position:absolute;top:40px}</style>
      <section style="left:40px;width:640px"><h3>Kod yapısı</h3><br><pre>src/
  components/   header, footer, button, formField …
  pages/        home, cardiology, contact, notFound
  i18n/         tr.js · en.js
  styles/       tokens.css · base · components
  scripts/      site.js · bina3d.js
  site.config.js
build.js        sayfaları dist/ klasörüne üretir
.github/        main → GitHub Pages
</pre></section>
      <section style="left:720px;width:680px"><h3>src/styles/tokens.css</h3><br><pre style="height:700px;overflow:hidden">${tokens}</pre></section>`;
    await git('/_c'); await js('__c.remove()'); await bekleKare(0.7);
    YARDIMCI['/_l'] = `${STIL}<h3 style="position:absolute;left:40px;top:30px">Lighthouse · telefon ve masaüstü</h3><img src="/tasarim/rapor/lighthouse-telefon.png" style="position:absolute;left:40px;top:90px;width:660px;max-height:680px;object-fit:contain;object-position:top"><img src="/tasarim/rapor/lighthouse-masaustu.png" style="position:absolute;left:740px;top:90px;width:660px;max-height:680px;object-fit:contain;object-position:top">`;
    await git('/_l'); await js('__c.remove()'); await bekleKare(0.87);
    YARDIMCI['/_s'] = `${STIL}<div style="height:810px;display:grid;place-content:center;text-align:center;gap:18px"><h1 style="font-size:64px">Akıllı Klinik</h1><p style="font-size:26px">sushikiddo.github.io/web-tasarim-klinik</p><p style="font-size:22px">github.com/sushikiddo/web-tasarim-klinik</p><p>Onur Can Orhan · Web Tasarımının Temelleri</p></div>`;
    await git('/_s'); await js('__c.remove()'); await bekleKare(1);
  },
};

const sure = (f) => Number(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' }).stdout);
const bolum = []; let toplam = 0;
try {
  for (const s of ANLATIM) {
    const ses = join(BURASI, 'ses', s.id + '.mp3');
    N = Math.ceil((ON + sure(ses) + SON) * FPS); n = 0;
    await SAHNE[s.id]();
    await surec(1);
    bolum.push({ ...s, ses, t: toplam / FPS, sn: N / FPS }); toplam += N;
    console.log(s.id, (N / FPS).toFixed(1), 'sn', n, 'kare');
  }
  ff.stdin.end(); await new Promise((r) => ff.on('close', r));
  const suz = bolum.map((b, i) => `[${i + 1}:a]aresample=48000,aformat=channel_layouts=stereo,adelay=${ON * 1000}:all=1,apad,atrim=0:${b.sn.toFixed(4)}[a${i}]`).join(';');
  spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', sessiz, ...bolum.flatMap((b) => ['-i', b.ses]), '-filter_complex',
    `${suz};${bolum.map((_, i) => `[a${i}]`).join('')}concat=n=${bolum.length}:v=0:a=1,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000[a]`,
    '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', HEDEF], { stdio: 'inherit' });
  const zaman = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  writeFileSync(HEDEF.replace(/mp4$/, 'txt'), `Akıllı Klinik · Web sitesi tanıtımı\nWeb Tasarımının Temelleri final projesi, Akdeniz Üniversitesi\n\nCanlı site: https://sushikiddo.github.io/web-tasarim-klinik/\nKod: https://github.com/sushikiddo/web-tasarim-klinik\n\nBölümler\n${bolum.map((b) => `${zaman(b.t)} ${b.baslik}`).join('\n')}\n\nKlinik, kişi ve iletişim bilgileri örnektir.\n`);
  console.log('toplam', zaman(toplam / FPS));
} finally { chrome.kill(); }
process.exit(0);
