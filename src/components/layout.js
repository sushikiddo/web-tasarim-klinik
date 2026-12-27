'use strict';

const { escapeHtml } = require('./html');

function serializeJsonLd(data) {
  return JSON.stringify(data, null, 2).replace(/</g, '\\u003c');
}

function pageLayout({
  lang = 'tr',
  siteName = 'Akıllı Klinik',
  title,
  description,
  basePath = '',
  bodyClass = '',
  skipLabel = 'İçeriğe atla',
  canonicalUrl = null,
  alternates = null,
  noindex = false,
  ogImageUrl = null,
  ogImageWidth = 1200,
  ogImageHeight = 630,
  ogImageAlt = '',
  jsonLd = null,
  styles = ['assets/fonts/fonts.css', 'styles/tokens.css', 'styles/base.css', 'styles/components.css'],
  headPrefix = '',
  extraHead = '',
  headerHtml = '',
  mainHtml = '',
  footerHtml = '',
  afterFooterHtml = '',
  scripts = ['scripts/site.js'],
  dataBina3d = null,
}) {
  const styleLinks = styles
    .map((href) => `  <link rel="stylesheet" href="${escapeHtml(`${basePath}${href}`)}">`)
    .join('\n');

  const scriptTags = scripts
    .map((src) => {
      const extra =
        dataBina3d && src === 'scripts/site.js'
          ? ` data-bina3d="${escapeHtml(`${basePath}${dataBina3d}`)}"`
          : '';
      return `  <script src="${escapeHtml(`${basePath}${src}`)}" defer${extra}></script>`;
    })
    .join('\n');

  const ogLocale = lang === 'en' ? 'en_US' : 'tr_TR';
  const ogLocaleAlt = lang === 'en' ? 'tr_TR' : 'en_US';

  const metaLines = [];
  if (noindex) {
    metaLines.push('  <meta name="robots" content="noindex, follow">');
  }
  if (canonicalUrl) {
    metaLines.push(`  <link rel="canonical" href="${escapeHtml(canonicalUrl)}">`);
  }
  if (Array.isArray(alternates)) {
    for (const alt of alternates) {
      metaLines.push(
        `  <link rel="alternate" hreflang="${escapeHtml(alt.hreflang)}" href="${escapeHtml(alt.href)}">`
      );
    }
  }

  metaLines.push('  <meta property="og:type" content="website">');
  metaLines.push(`  <meta property="og:site_name" content="${escapeHtml(siteName)}">`);
  metaLines.push(`  <meta property="og:locale" content="${ogLocale}">`);
  metaLines.push(`  <meta property="og:locale:alternate" content="${ogLocaleAlt}">`);
  metaLines.push(`  <meta property="og:title" content="${escapeHtml(title)}">`);
  metaLines.push(`  <meta property="og:description" content="${escapeHtml(description)}">`);
  if (canonicalUrl) {
    metaLines.push(`  <meta property="og:url" content="${escapeHtml(canonicalUrl)}">`);
  }
  if (ogImageUrl) {
    metaLines.push(`  <meta property="og:image" content="${escapeHtml(ogImageUrl)}">`);
    metaLines.push(`  <meta property="og:image:width" content="${escapeHtml(ogImageWidth)}">`);
    metaLines.push(`  <meta property="og:image:height" content="${escapeHtml(ogImageHeight)}">`);
    if (ogImageAlt) {
      metaLines.push(`  <meta property="og:image:alt" content="${escapeHtml(ogImageAlt)}">`);
    }
  }

  metaLines.push('  <meta name="twitter:card" content="summary_large_image">');
  metaLines.push(`  <meta name="twitter:title" content="${escapeHtml(title)}">`);
  metaLines.push(`  <meta name="twitter:description" content="${escapeHtml(description)}">`);
  if (ogImageUrl) {
    metaLines.push(`  <meta name="twitter:image" content="${escapeHtml(ogImageUrl)}">`);
    if (ogImageAlt) {
      metaLines.push(`  <meta name="twitter:image:alt" content="${escapeHtml(ogImageAlt)}">`);
    }
  }

  const jsonLdBlock = jsonLd
    ? `  <script type="application/ld+json">\n${serializeJsonLd(jsonLd)}\n  </script>\n`
    : '';

  const prefixBlock = headPrefix ? `${headPrefix}\n` : '';
  const extraHeadBlock = extraHead ? `${extraHead}\n` : '';
  const styleBlock = styleLinks ? `${styleLinks}\n` : '';

  return `<!DOCTYPE html>
<html lang="${escapeHtml(lang)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta name="theme-color" content="#F4BFC6" media="(max-width: 767px)">
  <meta name="theme-color" content="#FBF3EF">
  <link rel="icon" type="image/svg+xml" href="${escapeHtml(`${basePath}assets/img/favicon.svg`)}">
${metaLines.join('\n')}
${jsonLdBlock}${prefixBlock}${styleBlock}${extraHeadBlock}</head>
<body${bodyClass ? ` class="${escapeHtml(bodyClass)}"` : ''}>
<a class="skip-link" href="#main-content">${escapeHtml(skipLabel)}</a>
${headerHtml}
<main id="main-content" tabindex="-1">
${mainHtml}
</main>
${footerHtml}
${afterFooterHtml ? `${afterFooterHtml}\n` : ''}${scriptTags}
</body>
</html>
`;
}

module.exports = pageLayout;
