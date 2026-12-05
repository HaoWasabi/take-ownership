import { test, expect } from '@playwright/test';

test('place an order end to end', async ({ page }) => {
  // Visit home page — wait for product cards to appear
  await page.goto('/');
  await page.waitForSelector('.product-card');

  // Click the first product card that is NOT sold out
  const cards = page.locator('.product-card');
  const count = await cards.count();
  let clicked = false;
  for (let i = 0; i < count; i++) {
    const card = cards.nth(i);
    const soldOut = await card.locator('.sold-out-label').count();
    if (soldOut === 0) {
      await card.click();
      clicked = true;
      break;
    }
  }
  expect(clicked).toBe(true);

  // On product page, click Add to cart
  await page.waitForSelector('.btn-primary');
  await page.locator('.btn-primary').click();

  // Now on cart page — click Checkout
  await page.waitForSelector('.btn-primary');
  await page.locator('.btn-primary').click();

  // Fill checkout form
  await page.waitForSelector('#customer_name');
  await page.fill('#customer_name', 'Test Buyer');
  await page.fill('#customer_phone', '0901234567');
  await page.fill('#customer_email', 'buyer@example.com');
  await page.fill('#customer_address', '123 Test Street, Hanoi');

  // Submit
  await page.locator('button[type="submit"]').click();

  // Confirmation page — order code must be visible
  await page.waitForSelector('.order-code');
  const orderCode = await page.locator('.order-code').textContent();
  expect(orderCode).toMatch(/^TO-/);
});
