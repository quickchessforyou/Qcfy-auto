import type { Page } from '@playwright/test';

/**
 * The marketing home page (`/`). Login/signup are not a separate route — they're a
 * slide-in nav drawer with a modal on top of it (verified live 2026-08-17). The drawer
 * exists in the DOM at all viewport widths; only its CSS visibility differs.
 */
export class HomePage {
  constructor(private readonly page: Page) {}

  async goto() {
    await this.page.goto('/');
  }

  private async toggleNavDrawer() {
    await this.page.getByRole('button', { name: 'Toggle menu' }).click();
  }

  async openLoginModal() {
    await this.toggleNavDrawer();
    // The drawer also contains a small account-icon button confusingly labeled "Log in"
    // (lowercase) that just re-opens/closes the drawer itself — the real entry point is the
    // full-width "Log In" (capital I) button rendered inside the open drawer.
    await this.page.getByRole('button', { name: 'Log In', exact: true }).click();
  }

  async login(email: string, password: string) {
    await this.openLoginModal();

    await this.page.getByPlaceholder('Email or Username').fill(email);
    await this.page.getByPlaceholder('Password').fill(password);
    await this.page.getByRole('button', { name: 'Log In', exact: true }).click();
  }

  async isAuthenticated() {
    await this.toggleNavDrawer();
    const isVisible = await this.page.getByRole('button', { name: 'Log Out' }).isVisible();
    await this.toggleNavDrawer(); // toggle closed again, leave the page as we found it
    return isVisible;
  }

  async goToDashboard() {
    await this.toggleNavDrawer();
    await this.page.getByRole('button', { name: 'Go to dashboard' }).click();
  }
}
