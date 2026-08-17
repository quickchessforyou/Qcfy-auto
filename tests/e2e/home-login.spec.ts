import { test, expect, log } from '../support/merged-fixtures';
import { HomePage } from '../support/page-objects/HomePage';

const EMAIL = process.env.TEST_USER_EMAIL as string;
const PASSWORD = process.env.TEST_USER_PASSWORD as string;

test.describe('Login form (drives the real login flow, no cached session)', () => {
  // The merged `page`/`context` fixtures come pre-authenticated by default (createAuthFixtures()
  // overrides them). This is the one spec that needs to exercise the *actual* login form, so
  // it opts out — otherwise it would never see the logged-out nav state to log in from.
  test.use({ authSessionEnabled: false });

  test('[P0] user can log in from the home page nav drawer', async ({ page, interceptNetworkCall }) => {
    const homePage = new HomePage(page);
    const loginCall = interceptNetworkCall({ url: '**/api/user/login' });

    await log.step('Open home and log in');
    await homePage.goto();
    await homePage.login(EMAIL, PASSWORD);

    await log.step('Verify the login API call succeeded');
    const { status, responseJson } = await loginCall;
    expect(status).toBe(200);
    expect(responseJson.user.email).toBe(EMAIL);
    expect(responseJson.token).toBeTruthy();

    await log.step('Verify the nav reflects an authenticated session');
    expect(await homePage.isAuthenticated()).toBe(true);
  });
});

test.describe('Dashboard (reuses the cached auth session)', () => {
  test('[P0] authenticated user can reach the dashboard', async ({ page }) => {
    // Deliberately NOT logging in through the UI here — `page` is already authenticated via
    // the cached auth-session token (see global-setup.ts). Re-driving the real login form per
    // test would multiply real calls against the backend's userLoginRateLimiter for no benefit;
    // the login form itself is already covered by the spec above.
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/dashboard/i);
  });
});
