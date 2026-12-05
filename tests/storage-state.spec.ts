import { test, expect } from '@playwright/test';

test('user can access secure area using saved session', async ({ browser }) => {
    // Load the saved authentication state from auth.json
    const context = await browser.newContext({ storageState: 'auth.json' });
    try{
    const page = await context.newPage();
    await page.goto('https://the-internet.herokuapp.com/secure');

    // Verify that the URL is correct.
    await expect(page).toHaveURL(/\/secure$/);

    // Verify that the page has a heading with the name of Secure Area.
    await expect(
        page.getByRole('heading', {
            name: 'Secure Area',
            exact: true
        })
    ).toBeVisible();

    // Verify that the logout link is visible on the page.
    await expect(
        page.getByRole('link', { name: 'Logout' })
    ).toBeVisible();

    //  Verify that the text 'Logged in as tomsmith' is visible on the page.
    await expect(
        page.getByText('Logged in as tomsmith')
    ).toBeVisible();
}finally {
    await context.close();
}
});