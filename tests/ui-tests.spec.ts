import { test, expect, type Page } from '@playwright/test';

async function login(page: Page, username: string, password: string) {
  //Fill in the username and password fields and click the login button
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Login' }).click();
}

type LoginType = {
  username: string,
  password: string,
  expectedMessage: string,
  scenario: string,
  expectedUrl: RegExp
}

const loginTestCases: LoginType[] = [{
  username: "tomsmith",
  password: "SuperSecretPassword!",
  expectedMessage: "You logged into a secure area!",
  scenario: "successful login",
  expectedUrl: /\/secure$/
},
{
  username: "tomsmith",
  password: "WrongPassword!",
  expectedMessage: "Your password is invalid!",
  scenario: "invalid password @regression",
  expectedUrl: /\/login$/
}]

test.describe('Homepage tests', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('https://the-internet.herokuapp.com/');
  });

  test('homepage displays heading and navigation links', async ({ page }) => {

  // Expect page to have a heading with the name of Welcome to the-internet.
  await expect(
    page.getByRole('heading', { name: 'Welcome to the-internet' })
  ).toBeVisible();

  // Verify that the Add/Remove Elements link is visible on the homepage.
    await expect(
    page.getByRole('link', { name: 'Add/Remove Elements' })
  ).toBeVisible();

  });

    test('A/B Testing page displays the correct heading', async ({ page }) => {

    // Verify that the A/B Testing link is visible on the homepage.
    await expect(
      page.getByRole('link', { name: 'A/B Testing' })
    ).toBeVisible();


    // Click the A/B Testing link.
    await page.getByRole('link', { name: 'A/B Testing' }).click();


    // Verify that the correct heading is displayed.
    await expect(
      page.getByRole('heading', { name: /A\/B Test (Variation 1|Control)/ })
    ).toBeVisible();

    // Verify that the URL is correct.
    await expect(page).toHaveURL(/\/abtest$/);
  });

});

test.describe('Authentication tests', () => {

  test.describe('Login tests', () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('https://the-internet.herokuapp.com/login');
    });

    loginTestCases.forEach((testCase) => {
      test(`login test: ${testCase.scenario}`, async ({ page }) => {
      await login(page, testCase.username, testCase.password);
      await expect(page.locator('#flash'))
          .toContainText(testCase.expectedMessage);
      await expect(page).toHaveURL(testCase.expectedUrl);
      });
  });

    test('user can log in and log out successfully @smoke', async ({ page }) => {

      await expect(
        page.getByRole('heading', { name: 'Login Page' })
      ).toBeVisible();

      // Fill in the username and password fields and click the login button.
      await login(page, 'tomsmith', 'SuperSecretPassword!');

      // Verify that the URL is correct.
      await expect(page).toHaveURL(/\/secure$/);

      // Verify that the page has a heading with the name of Secure Area.
      await expect(
        page.getByRole('heading', { name: 'Secure Area' , exact: true})
      ).toBeVisible();

      // Verify that the flash message is visible on the page.
      await expect(
        page.locator('#flash')
      ).toBeVisible();

      // Verify that the logout link is visible on the page.
      await expect(
        page.getByRole('link', { name: 'Logout' })
      ).toBeVisible();

      // Click the logout button and verify that the page has a heading with the name of Login Page.
      await page.getByRole('link', { name: 'Logout' }).click();
      await expect(
        page.getByRole('heading', { name: 'Login Page' })
      ).toBeVisible();

    });
  });

  test('user cannot access secure area without logging in', async ({ page }) => {
    //try to go secure page without login and verify that the user is redirected to the login page
    await page.goto('https://the-internet.herokuapp.com/secure');
    // Verify that the user is redirected to the login page.
    await expect(page).toHaveURL(/\/login$/);
    //Verify that the page has a heading with the name of Login Page.
    await expect(
      page.getByRole('heading', { name: 'Login Page'})
    ).toBeVisible()
  });

});
