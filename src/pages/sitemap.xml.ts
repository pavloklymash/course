import type { APIRoute } from 'astro';

// Сайт з однієї сторінки. Адреса з'явиться, коли в site.json вказано домен
export const GET: APIRoute = ({ site }) => {
  const pages = site ? `<url><loc>${new URL('/', site).href}</loc></url>` : '';
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages}</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
