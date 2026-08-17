import { test as base } from '@playwright/test';
import { createAuthFixtures, setAuthProvider } from '@seontechnologies/playwright-utils/auth-session';
import qcfyAuthProvider from './auth-provider';

setAuthProvider(qcfyAuthProvider);

export const test = base.extend(createAuthFixtures());
