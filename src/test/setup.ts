import '@testing-library/jest-dom/vitest';

import { cleanup, configure } from '@testing-library/react';
import { afterAll, afterEach, beforeAll } from 'vitest';

import { tokenStore } from '@/services/api/tokenStore';

import { server } from './server';

// Pages are imported when first opened, which can take longer than the default second on a busy machine.
configure({ asyncUtilTimeout: 4000 });

window.scrollTo = () => {}; // jsdom has no scrolling

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
afterEach(() => {
  cleanup();
  server.resetHandlers();
  tokenStore.clear();
});
afterAll(() => server.close());
