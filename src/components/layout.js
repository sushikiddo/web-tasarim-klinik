'use strict';

const { escapeHtml } = require('./html');

function pageLayout({
  lang = 'tr',
  title,
  description,
  basePath = '',
  bodyClass = '',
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

  const prefixBlock = headPrefix ? `${headPrefix}\n` : '';

  return `<!DOCTYPE html>
<html lang="${escapeHtml(lang)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <link rel="icon" href="data:,">
${prefixBlock}${styleLinks}
${extraHead}
</head>
<body${bodyClass ? ` class="${escapeHtml(bodyClass)}"` : ''}>
${headerHtml}
<main>
${mainHtml}
</main>
${footerHtml}
${afterFooterHtml ? `${afterFooterHtml}\n` : ''}${scriptTags}
</body>
</html>
`;
}

module.exports = pageLayout;
