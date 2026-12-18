import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');
const siteUrl = (process.env.EXPO_PUBLIC_SITE_URL || 'https://imronarth.my.id').replace(/\/+$/, '');
const today = new Date().toISOString().slice(0, 10);

const skipFiles = new Set(['404.html', '+not-found.html', '_sitemap.html', '[slug].html']);

function collectRoutes(dir, prefix = '') {
  const routes = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (entry.name === '_expo' || entry.name === 'assets') continue;
      routes.push(...collectRoutes(path.join(dir, entry.name), `${prefix}/${entry.name}`));
      continue;
    }
    if (!entry.name.endsWith('.html') || skipFiles.has(entry.name) || entry.name.includes('[')) {
      continue;
    }
    if (entry.name === 'index.html') {
      routes.push({ path: `${prefix}/`, priority: prefix === '' ? '1.0' : '0.8', changefreq: 'weekly' });
    } else {
      const slug = entry.name.slice(0, -'.html'.length);
      routes.push({ path: `${prefix}/${slug}`, priority: '0.8', changefreq: 'monthly' });
    }
  }
  return routes;
}

const routes = collectRoutes(distDir).sort((a, b) => a.path.localeCompare(b.path));

const urlTags = routes
  .map(
    ({ path: routePath, priority, changefreq }) => `  <url>
    <loc>${siteUrl}${routePath}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`
  )
  .join('\n');

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlTags}
</urlset>
`;

fs.writeFileSync(path.join(distDir, 'sitemap.xml'), xml, 'utf8');
console.log(`Generated sitemap.xml with ${routes.length} URLs for ${siteUrl}`);
