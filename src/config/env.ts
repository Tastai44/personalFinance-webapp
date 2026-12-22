/**
 * Base URL for API calls. Empty means "same origin": the dev server proxy in development,
 * and a reverse proxy or the same domain in production.
 */
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');
