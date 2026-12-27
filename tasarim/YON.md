# Akıllı Klinik — tasarım yönü (v2)

v1 reddedildi: hazır açılış sayfası şablonuydu (etiket hapı + iki satır başlık + süzülen kartlar + 6 ikon kartı + 4 adım + rakam bandı + yıldızlı yorumlar + SSS). Bu belgedeki kurallar ondan kaçmak için.

## Fikir: "Kliniğe gelmeden önce yolunuzu bilin"
Hastanın asıl kaygısı: hangi doktora, ne zaman, binada nereye gideceğim, sonucum ne oldu. Site bunu bir **yönlendirme sistemi** (hastane tabelaları, kat renkleri, oda numaraları) ve **klinik belge** (randevu fişi, tahlil sonuç kâğıdı) diliyle anlatır. 3D, süs değil bilgidir: binanın kesit modeli hangi bölümün hangi katta olduğunu, kat planı da asansörden odaya yolu gösterir. Sitede bu model döndürülebilir olacak (Three.js), tasarımda Blender render'ı durur.

## Bina (tüm tasarımda aynı veri)
| Kat | Kod | Renk | Bölümler (oda) |
|---|---|---|---|
| Zemin | Z | taş gri `#8C8A84` | Danışma ve kayıt (Z01), Laboratuvar / kan alma (Z04), Bekleme salonu |
| 1. Kat | K1 | yeşil `#2F6B4F` | Dahiliye (101–103), Kadın Hastalıkları (106), Göz (108) |
| 2. Kat | K2 | mavi `#2C5D8A` | Kardiyoloji (204, EKG/efor 205), Çocuk Sağlığı (208–209), Dermatoloji (211) |
| 3. Kat | K3 | hardal `#B8862A` | Görüntüleme: röntgen, ultrason (301–303), Fizik Tedavi (306) |
Asansör ve merdiven her katta binanın kuzey-batı köşesinde. Otopark girişi binanın arkasında (B blok değil, tek bina). Adres: Şirinyalı Mah. Lara Cad. No: 142, Muratpaşa / Antalya.

Kat renkleri yalnız kat/bölüm anlamında kullanılır (rozet, şerit, harita). Süs rengi değildir.

## Görsel dil
- Renk (2026-12-27, kullanıcı): giriş alanı, sayfa başlığı ve telefonda üst bar pembe `#F4BFC6`; zemin kâğıt `#FBF3EF`; mürekkep çam yeşili `#12372A`; ince çizgiler `#12372A` %16–25; ikincil metin `#4B6157` (pembe üstünde mürekkep kullanılır). Birincil eylem düğmesi: dolu mürekkep, köşesi 4 px. Tek uyarı rengi kırmızı `#B3261E` yalnız "acil durumda 112" notunda.
- Tipografi (Windows'ta kurulu, Photoshop'ta da var): başlık ve tabela öğeleri **Bahnschrift** (yönlendirme tabelası hissi; büyük punto, sıkı satır aralığı, Light/Regular/SemiBold/Bold ağırlıkları değişken fonttan), gövde **Segoe UI**, oda/saat/kod gibi veriler **Consolas** (tablo hizası için).
- Düzen: 12 sütun, 1440 px, kenar 80 px. Bölümler kart değil **ince yatay çizgilerle** ayrılır; içerik tablo, liste, numaralı satır. Köşe yarıçapı en fazla 4 px (fiş/kâğıt öğeleri 2 px). Gölge yok; kâğıt üstüne kâğıt hissi için en fazla 1 px çizgi.
- Bölüm başlıkları tabela gibi: solda kare kat/bölüm kodu (ör. siyah kare içinde "01"), yanında başlık. Üstte küçük renkli etiket hapı yok.
- İkon: az. Yalnız işlev gösteren yerde (telefon, konum, saat, takvim), 1.5 px çizgi.
- Fotoğraf yer tutucuları kalabilir (adı `foto_yer_tutucu_*`), ama ana görsel 3D render'dır.

## Yasaklar
Uydurma istatistik ("18.000+ hasta", "%96"), yıldızlı yorum, "sakin/akıllı/zahmetsiz" gibi boş sıfatlar, görselin üstünde süzülen bilgi kartları, mor/neon/gradyan/cam, her şeyi kart yapmak, ikon kutusu + başlık + açıklama ızgarası, her bölüm üstünde küçük harfli etiket.

## Metin tonu
Somut ve kısa, tabela gibi: "Kardiyoloji 2. katta, 204 numaralı oda." "Kan alma 08:00–11:00, aç karnına gelin." Övgü yok, bilgi var.
