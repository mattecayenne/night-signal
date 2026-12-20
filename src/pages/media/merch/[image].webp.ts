import type { APIRoute, GetStaticPaths } from 'astro';
import { readFile } from 'node:fs/promises';
import { basename, resolve } from 'node:path';
import { exampleMerchPhotos } from '../../../content/merch.ts';
import { studioMode } from '../../../site.ts';

export const getStaticPaths: GetStaticPaths = () => {
  if (studioMode(import.meta.env.PUBLIC_STUDIO_MODE) === 'production') return [];
  return exampleMerchPhotos.map(photo => ({ params: { image: basename(photo, '.webp') } }));
};

export const GET: APIRoute = async ({ params }) => {
  const photo = exampleMerchPhotos.find(path => basename(path, '.webp') === params.image);
  if (!photo) return new Response(null, { status: 404 });
  const file = await readFile(resolve('assets', 'merch', basename(photo)));
  return new Response(new Uint8Array(file), { headers: { 'Content-Type': 'image/webp' } });
};
