/**
 * After `vite build`, generate a real static HTML entry page for every language
 * (dist/index.html, dist/el/index.html, dist/sr/index.html …) with translated <title>,
 * description, hreflang tags, and Open Graph previews for WhatsApp/Viber shares,
 * plus dist/sitemap.xml when preview is false.
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const meta = JSON.parse(await fs.readFile(path.resolve('src/i18n/meta.json'), 'utf8'));
const { siteUrl, preview, languages } = meta;
const codes = Object.keys(languages);
const DEFAULT = 'en';

const outDir = path.resolve('dist');
const template = await fs.readFile(path.join(outDir, 'index.html'), 'utf8');

const escape = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const urlFor = (code) => (code === DEFAULT ? siteUrl : `${siteUrl}${code}/`);
const ogImage = new URL('images/og-image.jpg', siteUrl).href;

function headFor(code) {
  const m = languages[code];
  return [
    `<title>${escape(m.title)}</title>`,
    `<meta name="description" content="${escape(m.description)}" />`,
    preview ? `<meta name="robots" content="noindex" />` : '',
    `<link rel="canonical" href="${urlFor(code)}" />`,
    ...codes.map((c) => `<link rel="alternate" hreflang="${languages[c].htmlLang}" href="${urlFor(c)}" />`),
    `<link rel="alternate" hreflang="x-default" href="${siteUrl}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Apartment Duri" />`,
    `<meta property="og:url" content="${urlFor(code)}" />`,
    `<meta property="og:title" content="${escape(m.ogTitle)}" />`,
    `<meta property="og:description" content="${escape(m.ogDescription)}" />`,
    `<meta property="og:locale" content="${m.ogLocale}" />`,
    ...codes
      .filter((c) => c !== code)
      .map((c) => `<meta property="og:locale:alternate" content="${languages[c].ogLocale}" />`),
    `<meta property="og:image" content="${ogImage}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escape(m.ogTitle)}" />`,
    `<meta name="twitter:description" content="${escape(m.ogDescription)}" />`,
    `<meta name="twitter:image" content="${ogImage}" />`,
  ]
    .filter(Boolean)
    .join('\n  ');
}

const HEAD_BLOCK = /<!-- head:start[\s\S]*?<!-- head:end -->/;
if (!HEAD_BLOCK.test(template)) {
  throw new Error('[build-locales] No head:start/head:end markers found in dist/index.html');
}

for (const code of codes) {
  const html = template
    .replace(/<html lang="[^"]*"/, `<html lang="${languages[code].htmlLang}"`)
    .replace(HEAD_BLOCK, headFor(code));
  const dir = code === DEFAULT ? outDir : path.join(outDir, code);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, 'index.html'), html, 'utf8');
}

if (!preview) {
  const urls = codes
    .map((code) => {
      const alternates = codes
        .map((c) => `    <xhtml:link rel="alternate" hreflang="${languages[c].htmlLang}" href="${urlFor(c)}" />`)
        .join('\n');
      return `  <url>\n    <loc>${urlFor(code)}</loc>\n${alternates}\n  </url>`;
    })
    .join('\n');
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`;
  await fs.writeFile(path.join(outDir, 'sitemap.xml'), sitemap, 'utf8');
}

console.log(`[build-locales] Wrote ${codes.length} language pages to dist/${preview ? ' (preview: noindex)' : ' + sitemap.xml'}`);
