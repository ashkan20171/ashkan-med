/** Runtime configuration boundary. Values can be supplied through Vite env files later. */
export const runtimeConfig = Object.freeze({
  appName: 'Ashkan Med',
  apiBaseUrl: import.meta.env?.VITE_API_BASE_URL || '/api',
  demoMode: import.meta.env?.VITE_DEMO_MODE !== 'false',
});
