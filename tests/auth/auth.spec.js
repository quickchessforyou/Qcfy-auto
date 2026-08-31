const { test, expect } = require('@playwright/test');

const API_URL = 'https://api-batch100.quickchessforyou.com';

test.describe('AUTH - Registration & Login', () => {

  test('Login - valid credentials', async ({ request }) => {
    const response = await request.post(`${API_URL}/api/user/login`, {
      data: {
        email: 'playwright.test.001@example.com',
        password: 'PlaywrightTest@123'
      }
    });

    console.log('Login Status:', response.status());

    const body = await response.json();

    console.log('Login Response:', body);

    expect(response.status()).toBe(200);
    expect(body).toHaveProperty('token');
  });

  test('Login - invalid password should fail', async ({ request }) => {
    const response = await request.post(`${API_URL}/api/user/login`, {
      data: {
        email: 'playwright.test.001@example.com',
        password: 'WrongPassword123'
      }
    });

    console.log('Invalid Login Status:', response.status());

    const body = await response.json();

    console.log('Invalid Login Response:', body);

    expect(response.status()).toBeGreaterThanOrEqual(400);
  });

  test('Login - unknown user should fail', async ({ request }) => {
    const response = await request.post(`${API_URL}/api/user/login`, {
      data: {
        email: 'automation-nonexistent-user@example.com',
        password: 'WrongPassword123'
      }
    });

    console.log('Unknown User Status:', response.status());

    const body = await response.json();

    console.log('Unknown User Response:', body);

    expect(response.status()).toBe(400);
    expect(body.message).toBe('User not found');
  });

  test('Login - missing email should fail', async ({ request }) => {
    const response = await request.post(`${API_URL}/api/user/login`, {
      data: {
        password: 'PlaywrightTest@123'
      }
    });

    console.log('Missing Email Status:', response.status());

    const body = await response.json();

    console.log('Missing Email Response:', body);

    expect(response.status()).toBeGreaterThanOrEqual(400);
  });

  test('Login - missing password should fail', async ({ request }) => {
    const response = await request.post(`${API_URL}/api/user/login`, {
      data: {
        email: 'playwright.test.001@example.com'
      }
    });

    console.log('Missing Password Status:', response.status());

    const body = await response.json();

    console.log('Missing Password Response:', body);

    expect(response.status()).toBeGreaterThanOrEqual(400);
  });

});

test.describe('AUTH - Registration', () => {

  test('Registration - valid new user', async ({ request }) => {
    const uniqueId = Date.now();

    const response = await request.post(`${API_URL}/api/user/register`, {
      multipart: {
        name: `Playwright User ${uniqueId}`,
        username: `pw_test_${uniqueId}`,
        email: `playwright.${uniqueId}@example.com`,
        password: 'PlaywrightTest@123'
      }
    });

    console.log('Registration Status:', response.status());

    const body = await response.json();

    console.log('Registration Response:', body);

    expect(response.status()).toBe(200);
    expect(body).toHaveProperty('token');
    expect(body).toHaveProperty('user');
  });


  test('Registration - missing required field should fail', async ({ request }) => {
    const uniqueId = Date.now();

    const response = await request.post(`${API_URL}/api/user/register`, {
      multipart: {
        name: `Playwright User ${uniqueId}`,
        username: `pw_missing_${uniqueId}`,
        email: `playwright.missing.${uniqueId}@example.com`
      }
    });

    console.log('Missing Field Registration Status:', response.status());

    const body = await response.json();

    console.log('Missing Field Registration Response:', body);

    expect(response.status()).toBe(400);
    expect(body.message).toBe('All fields are required');
  });


  test('Registration - duplicate email should fail', async ({ request }) => {
    const response = await request.post(`${API_URL}/api/user/register`, {
      multipart: {
        name: 'Duplicate Email Test',
        username: `duplicate_email_${Date.now()}`,
        email: 'playwright.test.001@example.com',
        password: 'PlaywrightTest@123'
      }
    });

    console.log('Duplicate Email Status:', response.status());

    const body = await response.json();

    console.log('Duplicate Email Response:', body);

    expect(response.status()).toBe(400);
    expect(body.message).toBe('User already exists');
  });


  test('Registration - duplicate username should fail', async ({ request }) => {
    const uniqueId = Date.now();

    const response = await request.post(`${API_URL}/api/user/register`, {
      multipart: {
        name: 'Duplicate Username Test',
        username: 'playwright_test_001',
        email: `duplicate.username.${uniqueId}@example.com`,
        password: 'PlaywrightTest@123'
      }
    });

    console.log('Duplicate Username Status:', response.status());

    const body = await response.json();

    console.log('Duplicate Username Response:', body);

    expect(response.status()).toBe(400);
    expect(body.message).toBe('Username already taken');
  });

});
