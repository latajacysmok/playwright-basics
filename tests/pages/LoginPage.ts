import { type Page, type Locator } from '@playwright/test';

export class LoginPage {
    private readonly page: Page;
    readonly usernameInput: Locator;
    readonly passwordInput: Locator;
    readonly loginButton: Locator;
    readonly loginPageHeading: Locator;

    constructor(page: Page) {

        this.page = page;
        this.usernameInput = this.page.getByLabel('Username');
        this.passwordInput =  this.page.getByLabel('Password');
        this.loginButton = this.page.getByRole('button', { name: 'Login' });
        this.loginPageHeading = this.page.getByRole('heading', { name: 'Login Page' });
    }

    async login(username: string, password: string) {
        await this.usernameInput.fill(username);
        await this.passwordInput.fill(password);
        await this.loginButton.click();

    }

}
