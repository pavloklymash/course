import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';

// Домен задається в src/content/site.json
const { url } = JSON.parse(readFileSync(new URL('./src/content/site.json', import.meta.url), 'utf8'));

export default defineConfig({
  site: url || undefined,
});
