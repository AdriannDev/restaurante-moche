import { defineCliConfig } from 'sanity/cli';
import proyecto from './proyecto.json' with { type: 'json' };

export default defineCliConfig({
  api: proyecto,
  // identifica al panel publicado en moche-panel.sanity.studio
  deployment: { appId: 'koivqy8oi54yoaet9krxrapa' },
});
