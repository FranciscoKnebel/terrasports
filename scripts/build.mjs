import { cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const pages = 'https://franciscoknebel.github.io/terrasports/';
const staging = process.argv.includes('--staging');
const site = new URL(staging ? pages + 'homologacao/' : process.env.SITE_URL || pages);
const verification = process.env.GOOGLE_SITE_VERIFICATION;

if (site.protocol !== 'https:' || site.username || site.password || site.search || site.hash ||
    site.hostname.endsWith('.example') || !/^\/[\w/-]*$/.test(site.pathname)) {
  throw new Error('SITE_URL deve ser o endereço HTTPS de produção, sem parâmetros ou fragmentos.');
}
if (!site.pathname.endsWith('/')) site.pathname += '/';

const tags = [
  `<meta property="og:url" content="${site.href}">`,
  `<meta property="og:image" content="${site.href}assets/cordas.webp">`,
];
if (staging) {
  tags.push('<meta name="robots" content="noindex, nofollow">');
} else {
  tags.push(`<link rel="canonical" href="${site.href}">`);
  if (verification) {
    if (!/^[\w-]+$/.test(verification)) throw new Error('Informe apenas o código da tag de verificação do Google.');
    tags.push(`<meta name="google-site-verification" content="${verification}">`);
  }
}

const output = staging ? 'dist/homologacao' : 'dist';
rmSync('dist', { recursive: true, force: true });
cpSync('public', output, { recursive: true });
const html = readFileSync('public/index.html', 'utf8');
writeFileSync(`${output}/index.html`, html.replace('<!-- Metadados de publicação -->', tags.join('\n  ')));

if (!staging) {
  writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${site.href}</loc></url>
</urlset>
`);
  // Crawlers only read robots.txt at the host root.
  if (site.pathname === '/') {
    writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${site.href}sitemap.xml\n`);
  }
}
