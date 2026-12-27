import type { APIRoute } from 'astro';
import { languages, studies, urlFor } from '../data/studies';

// Local builds use Astro's local origin. Public builds use the configured deployment URL.
export const GET: APIRoute = ({ site, url }) => {
  const origin = (site ?? url).origin;
  const entries = languages.flatMap(lang => [undefined, ...studies].map(study =>
    `  <url><loc>${origin}${urlFor(lang, study)}</loc></url>`
  ));
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join('\n')}
</urlset>
`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
