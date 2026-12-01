/**
 * plugins/index.ts
 *
 * Automatically included in `./src/main.ts`
 */

import type { App } from 'vue';
import { i18n } from '@/i18n';
import router from '@/router';
// Plugins
import vuetify from './vuetify';

export function registerPlugins(app: App): void {
  app.use(i18n).use(vuetify).use(router);
}
