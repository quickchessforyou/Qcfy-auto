import type { AuthProvider } from '@seontechnologies/playwright-utils/auth-session';

const FRONTEND_ORIGIN = process.env.BASE_URL || 'https://quickchessforyou.com';
const API_URL = process.env.API_URL || 'https://api.quickchessforyou.com/api';

function decodeJwtExpiry(token: string): number | null {
  try {
    const payload = token.split('.')[1];
    const json = JSON.parse(Buffer.from(payload, 'base64').toString('utf-8'));
    return typeof json.exp === 'number' ? json.exp : null;
  } catch {
    return null;
  }
}

/**
 * QuickChess4U auth is Bearer-JWT-in-localStorage (see Qcfy-FrontEnd/src/services/authStorage.js
 * and Qcfy-BackEnd/middleware/auth.middleware.js in the reference repos — confirmed live against
 * POST {API_URL}/user/login and GET {API_URL}/user/me). There are no auth cookies at all, so
 * `extractCookies` has nothing to return: browser tests load the persisted storageState below
 * directly (its `origins[].localStorage` entries), which Playwright restores natively.
 */
const qcfyAuthProvider: AuthProvider = {
  getEnvironment: (options) => options.environment || process.env.TEST_ENV || 'production',

  getUserIdentifier: (options) => options.userIdentifier || 'default',

  extractToken: (storageState) =>
    storageState?.origins?.[0]?.localStorage?.find((item) => item.name === 'token')?.value,

  extractCookies: () => [],

  // The installed package's real type is `isTokenExpired?(rawToken: string): boolean` — it is
  // called as `provider.isTokenExpired(token)` with the already-extracted token *string*, not
  // the storageState object (confirmed in node_modules/.../auth-session.d.ts and auth-session.js;
  // the auth-session.md knowledge fragment's `storageState.cookies.find(...)` example signature
  // does not match this installed version and silently made every token look expired).
  isTokenExpired: (rawToken) => {
    if (!rawToken) return true;

    const exp = decodeJwtExpiry(rawToken);
    if (!exp) return true;

    return Date.now() >= exp * 1000;
  },

  // playwright-utils deviation: raw `request` is the documented exception inside the auth
  // provider itself — the merged fixtures it would normally call through don't exist yet here.
  manageAuthToken: async (request, _options) => {
    const email = process.env.TEST_USER_EMAIL;
    const password = process.env.TEST_USER_PASSWORD;

    if (!email || !password) {
      throw new Error('TEST_USER_EMAIL and TEST_USER_PASSWORD must be set (see .env / .env.example)');
    }

    const response = await request.post(`${API_URL}/user/login`, {
      data: { email, password },
    });

    if (!response.ok()) {
      throw new Error(`QCFY login failed: ${response.status()} ${await response.text()}`);
    }

    const { token, user } = (await response.json()) as { token: string; user: unknown };

    return {
      cookies: [],
      origins: [
        {
          origin: FRONTEND_ORIGIN,
          localStorage: [
            { name: 'token', value: token },
            { name: 'user', value: JSON.stringify(user) },
          ],
        },
      ],
    };
  },
};

export default qcfyAuthProvider;
