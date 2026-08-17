import { test, expect, log } from '../support/merged-fixtures';

const API_URL = process.env.API_URL as string;
const EMAIL = process.env.TEST_USER_EMAIL as string;

test.describe('User API (authenticated)', () => {
  test('[P0] GET /user/me returns the logged-in test account', async ({ apiRequest, authToken }) => {
    await log.step('GET /user/me with the auth-session token');

    const { status, body } = await apiRequest<{ message: string; user: Record<string, unknown> }>({
      method: 'GET',
      baseUrl: API_URL,
      path: '/user/me',
      headers: { Authorization: `Bearer ${authToken}` },
    });

    expect(status).toBe(200);
    expect(body.user.email).toBe(EMAIL);
    expect(body.user).toHaveProperty('statistics');
  });
});
