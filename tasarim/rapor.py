"""Web Tasarımının Temelleri final raporunu (.docx) kurar; ek kütüphane istemez, ffmpeg ister.

python3 -I tasarim/rapor.py <sablon.docx> <ekran klasörü> <vesikalik.jpg> <kimlik.json> <hedef.docx> [youtube linki]
Ekran klasörü: canlı siteden d-*.png (1440 px) ve m-*.png (390 px). Kimlik ({"no","ad","tel"}),
vesikalık ve rapor kişisel veri olduğu için repoda tutulmaz.
"""
import json, re, subprocess, sys, tempfile, zipfile
from datetime import datetime, timezone
from pathlib import Path
from xml.sax.saxutils import escape

sablon, ekran, vesika, kimlik, hedef = map(Path, sys.argv[1:6])
link = sys.argv[6] if len(sys.argv) > 6 else None
T = Path(__file__).resolve().parent
SON = T / 'son'
CANLI = 'https://sushikiddo.github.io/web-tasarim-klinik/'
REPO = 'https://github.com/sushikiddo/web-tasarim-klinik'
gecici = Path(tempfile.mkdtemp())
eksik, medya, govde, baglar = [], [], [], []
LACIVERT, TAM, YARIM = '1F3A5F', 9638, 4819  # dxa


def boyut(yol):
    s = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', yol],
                       capture_output=True, text=True, check=True).stdout.strip().split(',')
    return int(s[0]), int(s[1])


def kirp(ad, y=None, h=None, w=None, x=0, en=1400):
    """cikti/ad dosyasini (istenirse kirparak) en fazla `en` piksel genislige indirir."""
    kaynak = Path(ad)
    W, H = boyut(kaynak)
    w, y = w or W, y or 0
    h = min(h or H, H - y)
    out = gecici / f'{kaynak.stem}_{x}_{y}.jpg'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', kaynak, '-vf',
                    f'crop={w}:{h}:{x}:{y},scale={min(w, en)}:-2', '-q:v', '3', out], check=True)
    return out


def calis(metin, *, b=False, i=False, u=False, renk=None, sz=22):
    return (f'<w:r><w:rPr><w:rFonts w:ascii="Calibri" w:cs="Calibri" w:eastAsia="Calibri" w:hAnsi="Calibri"/>'
            f'{"<w:b/><w:bCs/>" if b else ""}{"<w:i/><w:iCs/>" if i else ""}'
            f'{f"""<w:color w:val="{renk}"/>""" if renk else ""}<w:sz w:val="{sz}"/><w:szCs w:val="{sz}"/>{"<w:u w:val=\'single\'/>" if u else ""}</w:rPr>'
            f'<w:t xml:space="preserve">{escape(metin)}</w:t></w:r>')


def bag(adres, sz=20):  # tiklanabilir dis baglanti
    if adres not in baglar:
        baglar.append(adres)
    return f'<w:hyperlink r:id="rIdL{baglar.index(adres) + 1}">{calis(adres, renk="0563C1", u=True, sz=sz)}</w:hyperlink>'


def zengin(metin, **k):  # **kalin** parcalar
    return ''.join(calis(p, b=n % 2 == 1, **k) for n, p in enumerate(metin.split('**')) if p)


def par(ic, pPr=''):
    return f'<w:p><w:pPr>{pPr}</w:pPr>{ic}</w:p>'


def p(metin): govde.append(par(zengin(metin), '<w:spacing w:after="120"/>'))
def h1(metin, yeni=True):
    govde.append(par(calis_baslik(metin), f'<w:pStyle w:val="Heading1"/><w:keepNext/>{"<w:pageBreakBefore/>" if yeni else ""}'))
def h2(metin): govde.append(par(calis(metin, b=True, renk=LACIVERT, sz=24), '<w:pStyle w:val="Heading2"/><w:keepNext/><w:spacing w:before="200" w:after="80"/>'))
def calis_baslik(metin): return f'<w:r><w:t xml:space="preserve">{escape(metin)}</w:t></w:r>'
def madde(metin):
    govde.append(par(zengin(metin), '<w:pStyle w:val="ListParagraph"/><w:numPr><w:ilvl w:val="0"/><w:numId w:val="2"/></w:numPr><w:spacing w:after="60"/>'))


def resim(yol, cm_en, aciklama, cm_boy=None):
    W, H = boyut(yol)
    en = cm_en
    if cm_boy and en * H / W > cm_boy:
        en = cm_boy * W / H
    medya.append(yol)
    n, cx, cy = len(medya), int(en * 360000), int(en * 360000 * H / W)
    a = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"'
    t = escape(aciklama, {'"': '&quot;'})
    return (f'<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="{cx}" cy="{cy}"/>'
            f'<wp:docPr id="{n}" name="gorsel{n}" descr="{t}"/><wp:cNvGraphicFramePr><a:graphicFrameLocks {a} noChangeAspect="1"/></wp:cNvGraphicFramePr>'
            f'<a:graphic {a}><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">'
            f'<pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="{n}" name="gorsel{n}" descr="{t}"/><pic:cNvPicPr/></pic:nvPicPr>'
            f'<pic:blipFill><a:blip r:embed="rIdG{n}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>'
            f'<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="{cx}" cy="{cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom>'
            f'<a:ln w="6350"><a:solidFill><a:srgbClr val="BBBBBB"/></a:solidFill></a:ln></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>')


def altyazi(metin): return par(calis(metin, i=True, renk='555555', sz=18), '<w:spacing w:before="60" w:after="160"/><w:jc w:val="center"/>')


def bagla():
    """Onceki paragrafi (baslik/aciklama) arkasindan gelen gorselden ayirma."""
    if govde and govde[-1].startswith('<w:p>') and '<w:keepNext/>' not in govde[-1] and 'ListParagraph' not in govde[-1]:
        govde[-1] = govde[-1].replace('<w:pPr>', '<w:pPr><w:keepNext/>', 1)


def gorsel(yol, aciklama, cm=16.8, boy=None):
    bagla()
    govde.append(par(resim(yol, cm, aciklama, boy), '<w:keepNext/><w:jc w:val="center"/>'))
    govde.append(altyazi(aciklama))


def tablo(satirlar, enler, kenar='none', baslik=False):
    """satirlar: hucre basina hazir paragraf XML'i"""
    k = ''.join(f'<w:{y} w:val="{kenar}" w:color="BBBBBB" w:sz="{4 if kenar == "single" else 0}" w:space="0"/>'
                for y in ('top', 'left', 'bottom', 'right', 'insideH', 'insideV'))
    x = (f'<w:tbl><w:tblPr><w:tblW w:type="dxa" w:w="{sum(enler)}"/><w:tblBorders>{k}</w:tblBorders><w:tblLayout w:type="fixed"/></w:tblPr>'
         f'<w:tblGrid>{"".join(f"""<w:gridCol w:w="{e}"/>""" for e in enler)}</w:tblGrid>')
    for n, s in enumerate(satirlar):
        dolgu = '<w:shd w:val="clear" w:color="auto" w:fill="E9EDF2"/>' if baslik and n == 0 else ''
        x += '<w:tr><w:trPr><w:cantSplit/></w:trPr>' + ''.join(
            f'<w:tc><w:tcPr><w:tcW w:type="dxa" w:w="{e}"/>{dolgu}</w:tcPr>{h}</w:tc>' for e, h in zip(enler, s)) + '</w:tr>'
    govde.append(x + '</w:tbl>' + par('', '<w:spacing w:after="60"/>'))


def yanyana(ciftler, cm=8.1, boy=None):
    bagla()
    en = TAM // len(ciftler)
    tablo([[par(resim(y, cm, a, boy), '<w:jc w:val="center"/>') + altyazi(a) for y, a in ciftler]], [en] * len(ciftler))


def veri(satirlar, enler):
    tablo([[par(calis(h, b=n == 0, sz=20), '<w:spacing w:before="40" w:after="40"/>') for h in s] for n, s in enumerate(satirlar)], enler, 'single', True)


# ---- Kapak
kim = json.loads(kimlik.read_text(encoding='utf-8-sig'))
if not link:
    eksik.append('YouTube linki')
yt = link or '[VİDEO YÜKLENİNCE EKLENECEK]'
govde += [
    par(calis('WEB TASARIMININ TEMELLERİ', b=True, renk=LACIVERT, sz=44), '<w:spacing w:before="1200"/><w:jc w:val="center"/>'),
    par(calis('Final Proje Raporu', renk='444444', sz=32), '<w:spacing w:after="120"/><w:jc w:val="center"/>'),
    par(calis('Akıllı Klinik · Arayüz tasarımından canlı web sitesine', renk='666666', sz=24),
        f'<w:pBdr><w:bottom w:val="single" w:color="{LACIVERT}" w:sz="12" w:space="8"/></w:pBdr><w:spacing w:after="800"/><w:jc w:val="center"/>'),
]
bilgi = [('Öğrenci No', kim['no']), ('Adı Soyadı', kim['ad']), ('Cep Tel No', kim['tel']),
         ('Canlı site', CANLI), ('GitHub', REPO), ('YouTube', yt)]
ic = ''.join(par(calis(a, b=True, renk=LACIVERT), '<w:spacing w:after="20"/>') + par(bag(d) if d.startswith('https://') else calis(d, sz=20), '<w:spacing w:after="120"/>') for a, d in bilgi)
tablo([[par(resim(vesika, 3.6, 'Vesikalık fotoğraf'), '<w:jc w:val="center"/>'), ic]], [2900, 6738])
govde.append(par(calis('Aralık 2026', renk='666666'), '<w:spacing w:before="600"/><w:jc w:val="center"/>'))

# ---- 1
h1('1. Proje')
p('Grafik Animasyon 1 dersinin finalinde tasarlanan **Akıllı Klinik** arayüzü, çalışan, iki dilli ve yayında bir web sitesine dönüştürüldü. Klinik, hekimler ve veriler örnektir; formlar gerçek gönderim yapmaz.')
madde('**Sayfalar:** Ana sayfa, Kardiyoloji, İletişim (form), 404; her biri Türkçe ve İngilizce. Dil düğmesi aynı sayfanın diğer diline gider.')
madde('**Etkileşimler:** Bölümler menüsü, düğme durumları (normal, hover, odak, pasif), kata göre tablo filtresi ve kat planı, döndürülebilir 3D bina modeli, kat koduna basınca binadan öne çıkan kat, ekrana gelince asansörden odaya çizilen yol, form doğrulaması, telefonda hamburger menü.')
madde('**Görünümler:** 390, 768 ve 1440 px; yatay kaydırma yok.')
h2('Kod yapısı')
veri([['Dosya / klasör', 'Görevi'],
      ['build.js', 'Bağımlılığı olmayan Node betiği; sayfaları dist/ klasörüne üretir'],
      ['src/components/', 'Header, footer, düğme, form alanı gibi parçalar; bir kez yazılıp her sayfada kullanılır'],
      ['src/pages/', 'Sayfa şablonları (her sayfa için tek şablon)'],
      ['src/i18n/', 'Türkçe ve İngilizce metinler'],
      ['src/styles/tokens.css', 'Renk, yazı tipi, boşluk ve köşe değerleri tek yerde'],
      ['.github/workflows/', 'main dalına gönderilen her değişiklik GitHub Pages’te yayımlanır']], [3000, 6638])
h2('Tasarımdan farklar')
madde('Bahnschrift, Segoe UI ve Consolas yalnız Windows’ta bulunduğu için diğer cihazlarda yedekleri (Barlow, Selawik, Inconsolata) yüklenir.')
madde('3D model sayfa hızını korumak için üzerine gelinince ya da dokununca yüklenir; o ana kadar aynı açıdan görseli durur.')
madde('Katın öne çıkması ve yolun çizilmesi yalnız harekettir; durağan hâlleri tasarımla aynıdır. Hareket azaltma tercihinde yol çizili durur.')
madde('404 sayfası tasarımda yoktu; stil rehberine uygun olarak eklendi.')
madde('İngilizce sayfadaki “Mobil uygulama” görseli, tasarımdaki Türkçe ekranın kendisidir.')

# ---- 2
h1('2. Tasarım ve site, yan yana (masaüstü)')
p('Solda PSD’den dışa aktarılan tasarım, sağda canlı sitenin 1440 px ekran görüntüsü.')
def cift(tasarim, site, ad, y=None, h=None, boy=20):
    yanyana([(kirp(SON / tasarim, y, h, en=1100), f'PSD · {ad}'), (kirp(ekran / site, y, h, en=1100), f'Site · {ad}')], boy=boy)
h2('Ana sayfa')
cift('web-anasayfa.jpg', 'd-ana.png', 'giriş, bugün açık bölümler, yol bulma', 0, 2350)
cift('web-anasayfa.jpg', 'd-ana.png', 'tahlil sonucu ve hekimler', 2350, 1750)
cift('web-anasayfa.jpg', 'd-ana.png', 'mobil uygulama, iletişim, alt bilgi', 4100, 1800)
h2('Kardiyoloji')
cift('web-icsayfa1.jpg', 'd-kar.png', 'üst yarı', 0, 2050)
cift('web-icsayfa1.jpg', 'd-kar.png', 'alt yarı', 2050, 2100)
h2('İletişim')
cift('web-icsayfa2.jpg', 'd-ile.png', 'iletişim ve ulaşım')

# ---- 3
h1('3. Tasarım ve site, yan yana (telefon)')
def mcift(tasarim, site, ad):
    yanyana([(kirp(SON / tasarim), f'PSD · {ad}'), (kirp(ekran / site, en=780), f'Site · {ad}')], cm=6.2)
h2('Ana ekran')
mcift('mobil-ekran1.jpg', 'm-ana.png', 'ana sayfa')
h2('Açık hamburger menü')
mcift('mobil-ekran2.jpg', 'm-menu.png', 'açık menü')
h2('Detay sayfası')
mcift('mobil-ekran3.jpg', 'm-kar.png', 'randevu detayı (Kardiyoloji)')
h2('İletişim ve İngilizce ana sayfa (telefon)')
yanyana([(kirp(ekran / 'm-ile.png', en=780), 'Site · İletişim'), (kirp(ekran / 'm-en.png', en=780), 'Site · English home')], cm=6.2)

# ---- 4
h1('4. 404 ve İngilizce sayfalar')
gorsel(kirp(ekran / 'd-404.png', en=1200), 'Site · Özel 404 sayfası', cm=14)
yanyana([(kirp(ekran / 'd-en.png', 0, 2350, en=1000), 'Home'), (kirp(ekran / 'd-enk.png', 0, 2350, en=1000), 'Cardiology'),
         (kirp(ekran / 'd-eni.png', en=1000), 'Contact')], cm=5.3, boy=11)

# ---- 5
h1('5. Test ve ölçüm sonuçları')
p('Lighthouse 13.9.1, canlı sitede 6 sayfa (Türkçe ve İngilizce), telefon ve masaüstü: **performans, erişilebilirlik, en iyi uygulamalar ve SEO 100**. Aşağıda ana sayfanın sonuçları.')
gorsel(kirp(T / 'rapor' / 'lighthouse-telefon.png'), 'Lighthouse · telefon', cm=13)
gorsel(kirp(T / 'rapor' / 'lighthouse-masaustu.png'), 'Lighthouse · masaüstü', cm=13)
madde('Klavye: Tab ile gezilen öğelerde odak halkası görünür; menü Esc ile kapanır.')
madde('Hareket azaltma tercihi açıkken geçişler kapanır.')
madde('Sayfa başına başlık ve açıklama, Open Graph, sitemap.xml, robots.txt, JSON-LD ve llms.txt vardır.')

# ---- 6
h1('6. Yapay zekâ araçları, skills ve kaynaklar')
h2('Yapay zekâ araçları')
veri([['Araç', 'Nerede kullanıldı'],
      ['Claude Code (Anthropic)', 'Planlama, görev dağıtımı, denetim, küçük düzeltmeler, yayın ve rapor'],
      ['Antigravity CLI · Gemini Neon (Google)', 'Sayfaların ve derleme betiğinin yazımı'],
      ['ElevenLabs', 'Tanıtım videosunun seslendirmesi']], [3600, 6038])
h2('Skills')
veri([['Skill', 'Amaç'],
      ['superpowers: using-superpowers', 'Çalışma düzeni'],
      ['skill-arsivi', 'Denetim skill’lerini bulmak'],
      ['accessibility', 'WCAG denetimi: klavye, odak, form durumları'],
      ['no-ai-design-slop', 'Tasarım denetimi: işlevsiz ya da süs öğe kontrolü']], [3600, 6038])
h2('Görsel ve font kaynakları')
veri([['Kaynak', 'Açıklama'],
      ['Bina modeli ve kat planı', 'Proje için Blender’da modellendi; hazır model ya da stok fotoğraf yok'],
      ['İkonlar, logo, kroki', 'Proje için kodla çizildi'],
      ['Bahnschrift, Segoe UI, Consolas', 'Windows sistem yazı tipleri (tasarımın yazı tipleri)'],
      ['Barlow, Inconsolata', 'Google Fonts, SIL Open Font License'],
      ['Selawik', 'Microsoft, SIL Open Font License'],
      ['Three.js', 'MIT lisansı'],
      ['Lighthouse, Playwright', 'Test ve ekran görüntüsü araçları']], [3600, 6038])

# ---- Paket
with zipfile.ZipFile(sablon) as z:
    belge = z.read('word/document.xml').decode()
    iliski = z.read('word/_rels/document.xml.rels').decode()
    bas = belge[:belge.index('<w:body>') + 8]
    son = belge[belge.rindex('<w:sectPr>'):]
    iliski = re.sub(r'<Relationship [^>]*relationships/(image|hyperlink)"[^>]*/>', '', iliski)
    iliski = iliski.replace('</Relationships>', ''.join(
        f'<Relationship Id="rIdG{n}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/g{n}.jpg"/>'
        for n in range(1, len(medya) + 1)) + ''.join(
        f'<Relationship Id="rIdL{n}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="{escape(a)}" TargetMode="External"/>'
        for n, a in enumerate(baglar, 1)) + '</Relationships>')
    with zipfile.ZipFile(hedef, 'w', zipfile.ZIP_DEFLATED) as o:
        for ad in z.namelist():
            if ad.endswith('/') or ad.startswith('word/media/') or ad in ('word/document.xml', 'word/_rels/document.xml.rels'):
                continue
            veri_ = z.read(ad)
            if ad == 'docProps/core.xml':
                simdi = datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ').encode()
                veri_ = re.sub(rb'>\d{4}-\d\d-\d\dT[^<]*<', b'>' + simdi + b'<', veri_.replace('Grafik Animasyon'.encode(), 'Web Tasarımı'.encode()).replace('Vize'.encode(), b'Final'))
            o.writestr(ad, veri_)
        o.writestr('word/document.xml', bas + ''.join(govde) + son)
        o.writestr('word/_rels/document.xml.rels', iliski)
        for n, y in enumerate(medya, 1):
            o.write(y, f'word/media/g{n}.jpg')
print(f'{hedef.name}: {len(medya)} gorsel, {hedef.stat().st_size / 1048576:.1f} MB')
if eksik:
    print('EKSIK: ' + ', '.join(eksik))
    sys.exit(1)
