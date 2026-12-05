import { test as setup, expect} from '@playwright/test';
import { LoginPage } from './pages/LoginPage';


setup('authenticate', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await page.goto('https://the-internet.herokuapp.com/login');

    await expect(
        page.getByRole('heading', { name: 'Login Page' })
    ).toBeVisible();

    // Fill in the username and password fields and click the login button.
      await loginPage.login('tomsmith', 'SuperSecretPassword!');


      // Verify that the URL is correct.
      await expect(page).toHaveURL(/\/secure$/);

      // Save the authenticated browser state.
      await page.context().storageState({ path: 'auth.json' });

});