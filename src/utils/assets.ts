import type { ImageMetadata } from 'astro';

// Дозволяє вказувати у файлах контенту шлях відносно src/assets, напр. "hero/hand.png"
const images = import.meta.glob<ImageMetadata>('/src/assets/**/*.{png,jpg,jpeg,webp}', {
  eager: true,
  import: 'default',
});
const vectors = import.meta.glob<string>('/src/assets/**/*.svg', {
  eager: true,
  query: '?url',
  import: 'default',
});

function find<T>(files: Record<string, T>, path: string): T {
  const file = files[`/src/assets/${path}`];
  if (!file) throw new Error(`Файл не знайдено: src/assets/${path}`);
  return file;
}

export const image = (path: string) => find(images, path);
// Для srcset: пробіл у шляху (назва папки проєкту) розриває адресу навпіл
export const srcset = (path: string) => image(path).src.replaceAll(' ', '%20');
export const svg = (path: string) => find(vectors, path);
// Файл із public або сторінка: дописує папку, у якій лежить сайт (base)
export const publicPath = (path: string) => import.meta.env.BASE_URL.replace(/\/$/, '') + path;
