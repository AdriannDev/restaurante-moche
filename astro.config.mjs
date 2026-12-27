import { defineConfig } from 'astro/config';

export default defineConfig({
  // Cambiar por el dominio final antes de publicar: de aquí salen los enlaces canónicos y los de compartir.
  site: 'https://restaurantemoche.com.pe',
  trailingSlash: 'always',
  build: { format: 'directory' },
  devToolbar: { enabled: false },
});
