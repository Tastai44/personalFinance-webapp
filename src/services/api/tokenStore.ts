/**
 * The access token lives in memory only: never in localStorage, where any injected script could read it.
 * A page reload loses it, and the app gets a new one from the refresh token cookie.
 */
let accessToken: string | null = null;
const sessionEndedListeners = new Set<() => void>();

export const tokenStore = {
  get: () => accessToken,
  set: (token: string) => {
    accessToken = token;
  },
  clear: () => {
    accessToken = null;
  },
};

/** Called when the session can no longer be renewed (refresh token expired, revoked or missing). */
export function onSessionEnded(listener: () => void) {
  sessionEndedListeners.add(listener);
  return () => {
    sessionEndedListeners.delete(listener);
  };
}

export function notifySessionEnded() {
  tokenStore.clear();
  sessionEndedListeners.forEach((listener) => listener());
}
