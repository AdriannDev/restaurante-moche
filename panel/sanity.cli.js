import { defineCliConfig } from 'sanity/cli';
import proyecto from './proyecto.json' with { type: 'json' };

export default defineCliConfig({ api: proyecto });
