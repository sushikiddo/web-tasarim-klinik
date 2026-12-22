'use strict';

// Site adresinin tek kaynağı: özel alan adına geçildiğinde yalnız bu satır güncellenir.
const SITE_URL = 'https://sushikiddo.github.io/web-tasarim-klinik/';

function normalizeBaseUrl(url) {
  return url.endsWith('/') ? url : `${url}/`;
}

function absoluteUrl(relPath = '') {
  const base = normalizeBaseUrl(SITE_URL);
  const clean = String(relPath || '').replace(/^\/+/, '');
  return `${base}${clean}`;
}

const ROUTES = {
  home: {
    tr: '',
    en: 'en/',
  },
  cardiology: {
    tr: 'kardiyoloji/',
    en: 'en/cardiology/',
  },
  contact: {
    tr: 'iletisim/',
    en: 'en/contact/',
  },
};

const OG_IMAGES = {
  tr: {
    path: 'assets/img/og-share.png',
    width: 1200,
    height: 630,
  },
  en: {
    path: 'assets/img/og-share-en.png',
    width: 1200,
    height: 630,
  },
};

function getPageSeo(routeKey, lang) {
  const route = ROUTES[routeKey];
  const og = OG_IMAGES[lang] || OG_IMAGES.tr;
  if (!route) {
    return {
      canonicalUrl: null,
      alternates: null,
      ogImageUrl: absoluteUrl(og.path),
      ogImageWidth: og.width,
      ogImageHeight: og.height,
    };
  }

  const trUrl = absoluteUrl(route.tr);
  const enUrl = absoluteUrl(route.en);
  return {
    canonicalUrl: lang === 'en' ? enUrl : trUrl,
    alternates: [
      { hreflang: 'tr', href: trUrl },
      { hreflang: 'en', href: enUrl },
      { hreflang: 'x-default', href: trUrl },
    ],
    ogImageUrl: absoluteUrl(og.path),
    ogImageWidth: og.width,
    ogImageHeight: og.height,
  };
}

function buildClinicJsonLd({ t, pageUrl, imageUrl }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'MedicalClinic',
    '@id': `${normalizeBaseUrl(SITE_URL)}#clinic`,
    name: t.site.name,
    description: t.meta.homeDescription,
    url: pageUrl,
    image: imageUrl,
    telephone: '+90-242-555-01-48',
    email: t.site.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress:
        t.lang === 'en'
          ? 'Şirinyalı Dist., Lara Ave. No: 142'
          : 'Şirinyalı Mah. Lara Cad. No: 142',
      addressLocality: 'Muratpaşa',
      addressRegion: 'Antalya',
      addressCountry: 'TR',
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '08:00',
        closes: '20:00',
      },
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Saturday'],
        opens: '09:00',
        closes: '14:00',
      },
    ],
    medicalSpecialty: [
      'InternalMedicine',
      'Gynecologic',
      'Ophthalmology',
      'Cardiovascular',
      'Pediatric',
      'Dermatology',
      'Radiography',
      'Physiotherapy',
    ],
    availableLanguage: ['tr', 'en'],
    isAcceptingNewPatients: true,
  };
}

function buildBreadcrumbJsonLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

module.exports = {
  SITE_URL: normalizeBaseUrl(SITE_URL),
  ROUTES,
  OG_IMAGES,
  absoluteUrl,
  getPageSeo,
  buildClinicJsonLd,
  buildBreadcrumbJsonLd,
};
