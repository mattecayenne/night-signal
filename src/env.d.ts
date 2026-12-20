/// <reference types="astro/client" />

interface ImportMetaEnv {
  readonly PUBLIC_STUDIO_MODE?: 'production' | 'staging';
  readonly PUBLIC_STUDIO_FORMS?: 'enabled';
}
