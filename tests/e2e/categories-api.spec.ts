import { test, expect, log } from '../support/merged-fixtures';

// API tests target api.quickchessforyou.com, a different origin than the frontend `baseURL`
// configured in playwright.config.ts — pass `baseUrl` explicitly rather than relying on it.
const API_URL = process.env.API_URL as string;

test.describe('Categories API (public, unauthenticated)', () => {
  test('[P1] returns the active puzzle categories', async ({ apiRequest }) => {
    await log.step('GET /category/get-categories');

    // No response schema found for this endpoint (no OpenAPI/Zod model in the reference repos);
    // assertions below cover the fields this test is about only.
    const { status, body } = await apiRequest<Array<Record<string, unknown>>>({
      method: 'GET',
      baseUrl: API_URL,
      path: '/category/get-categories',
    });

    expect(status).toBe(200);
    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBeGreaterThan(0);

    const [first] = body;
    expect(first).toHaveProperty('_id');
    expect(first).toHaveProperty('name');
    expect(first).toHaveProperty('totalPuzzles');
  });
});
