import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';

// Адреса задається в src/content/site.json: домен іде в site, папка після нього (/course) — у base.
// Після переїзду на свій домен досить поміняти адресу там
const { url } = JSON.parse(readFileSync(new URL('./src/content/site.json', import.meta.url), 'utf8'));

const address = new URL(url);

export default defineConfig({
  site: address.origin,
  base: address.pathname,
});
