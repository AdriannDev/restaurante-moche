import { defineConfig } from 'astro/config';

// En Vercel usa la dirección del proyecto, y el dominio propio cuando se le conecte uno.
const enVercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export default defineConfig({
  // De aquí salen los enlaces canónicos y los de compartir.
  site: enVercel ? `https://${enVercel}` : 'https://restaurantemoche.com.pe',
  trailingSlash: 'always',
  build: { format: 'directory' },
  devToolbar: { enabled: false },
});
