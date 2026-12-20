import { approvedWork, isComparison } from './content/media.ts';
import { studio } from './content/studio.ts';

export type Route = '' | 'services' | 'merch' | 'start' | 'work' | 'privacy' | 'terms';
export type SiteContext = { preview: boolean; forms: boolean; filePreview?: boolean; merchTestCheckout?: boolean };

export function studioMode(configured?: string, deployContext = process.env.CONTEXT) {
  if (deployContext === 'production' || configured === 'production') return 'production';
  return configured === 'staging' ? 'staging' : 'preview';
}

export const titles: Record<Route, string> = {
  '': studio.name,
  services: 'Services',
  merch: 'Merch',
  start: 'Start a project',
  work: 'Selected work',
  privacy: 'Privacy',
  terms: 'Service terms',
};

export const hasWorkPage = approvedWork.length >= 2;
export const featured = approvedWork.find(isComparison);

export function routes(): Route[] {
  return ['', 'services', 'merch', 'start', 'privacy', 'terms', ...(hasWorkPage ? ['work' as const] : [])];
}

export function pageUrl(route: Route, from: Route, context: SiteContext) {
  if (!context.filePreview) return route ? `/${route}/` : '/';
  return `${from ? '../' : './'}${route ? `${route}/` : ''}index.html`;
}

export function assetUrl(asset: string, from: Route, context: SiteContext) {
  if (!/^[a-z0-9][a-z0-9_./-]*$/i.test(asset) || asset.split('/').some(part => part === '..')) {
    throw new Error(`Use a local asset path for ${asset}`);
  }
  return `${context.filePreview ? (from ? '../' : './') : '/'}${asset}`;
}

export function escapeHtml(value: string | number) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character] ?? character);
}
