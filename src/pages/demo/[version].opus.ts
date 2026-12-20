import type { APIRoute, GetStaticPaths } from 'astro';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { studioMode } from '../../site.ts';

export const getStaticPaths: GetStaticPaths = () => {
  if (studioMode(import.meta.env.PUBLIC_STUDIO_MODE) === 'production') return [];
  return ['before', 'after'].map(version => ({ params: { version } }));
};

export const GET: APIRoute = async ({ params }) => {
  const name = params.version === 'before' ? 'before' : 'after';
  const file = await readFile(resolve('assets', `${name}.opus`));
  return new Response(new Uint8Array(file), { headers: { 'Content-Type': 'audio/ogg' } });
};
