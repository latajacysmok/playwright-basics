import {type Page, type Locator } from '@playwright/test';

export class SecurePage {
    private readonly page: Page;
    readonly logoutLink: Locator;
    readonly secureAreaHeading: Locator;
    readonly flashMessage: Locator;

    constructor(page: Page) {

        this.page = page;
        this.logoutLink = this.page.getByRole('link', { name: 'Logout' });
        this.secureAreaHeading = this.page.getByRole('heading', { name: 'Secure Area' , exact: true});
        this.flashMessage = this.page.locator('#flash');
    }

    async logout() {
    await this.logoutLink.click();
    }
}