/**
 * main.ts
 *
 * Bootstraps Vuetify and other plugins then mounts the App
 */

// Tailwind should be loaded before
import './styles/tailwind.css';

// Plugins
import { registerPlugins } from '@/plugins';

import { createPinia } from 'pinia';
import { initLocale } from '@/i18n/resolve';
// Components
import App from './App.vue';

// Composables
import { createApp } from 'vue';

const app = createApp(App);
const pinia = createPinia();

registerPlugins(app);

app.use(pinia);
app.mount('#app');

// Not awaited: the interface starts in the browser's language and only switches once a vehicle
// reports its own, so a slow or missing answer never delays the first paint.
initLocale().catch((error) => {
  console.error('Failed to resolve the interface language:', error);
});
