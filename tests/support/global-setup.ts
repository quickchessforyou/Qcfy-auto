import { authStorageInit, configureAuthSession, setAuthProvider, authGlobalInit } from '@seontechnologies/playwright-utils/auth-session';
import qcfyAuthProvider from './auth-provider';

async function globalSetup() {
  authStorageInit();

  // NOTE: the `auth-session.md` knowledge fragment's example option is `authStoragePath`, but
  // the installed @seontechnologies/playwright-utils package's real type (checked directly in
  // node_modules) calls it `storageDir`, rooted under process.cwd() — the environment and user
  // identifier are appended by the provider (verified: run wrote to `.auth/production/default/`).
  configureAuthSession({
    storageDir: `${process.cwd()}/.auth`,
  });

  // Order matters: provider must be registered before init (see auth-session.md Anti-Patterns).
  setAuthProvider(qcfyAuthProvider);

  await authGlobalInit();
}

export default globalSetup;
