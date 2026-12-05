import { test, expect } from '@playwright/test';

// ---------------------------------------------------------------------------
// Test 1 — place an order end to end
// ---------------------------------------------------------------------------
test('place an order end to end', async ({ page }) => {
  // Home page — wait for product grid
  await page.goto('/');
  await page.waitForSelector('.product-card');

  // Find the first in-stock card (no sold-out overlay) and click it
  const cards = page.locator('.product-card');
  const count = await cards.count();
  let found = false;
  for (let i = 0; i < count; i++) {
    const card = cards.nth(i);
    const soldOutCount = await card.locator('.sold-out-label').count();
    if (soldOutCount === 0) {
      await card.click();
      found = true;
      break;
    }
  }
  expect(found).toBe(true);

  // Product detail page — wait for the Add to cart button and click it
  const addBtn = page.locator('button.btn-primary');
  await addBtn.waitFor({ state: 'visible' });
  await addBtn.click();

  // Cart page — wait for the cart-link in header to show a badge, then proceed
  await page.waitForURL('**/cart');
  const checkoutBtn = page.locator('.cart-summary a.btn-primary');
  await checkoutBtn.waitFor({ state: 'visible' });
  await checkoutBtn.click();

  // Checkout page — fill the form using stable id selectors
  await page.waitForURL('**/checkout');
  await page.waitForSelector('#customer_name');

  await page.fill('#customer_name', 'Test Buyer');
  await page.fill('#customer_phone', '0901234567');
  await page.fill('#customer_email', 'buyer@example.com');
  await page.fill('#customer_address', '123 Test Street, Hanoi');

  // Submit the order
  await page.locator('button[type="submit"]').click();

  // Confirmation page — URL and order code
  await page.waitForURL('**/confirmation');
  await page.waitForSelector('.confirmation-code');

  const orderCode = await page.locator('.confirmation-code').textContent();
  expect(orderCode).toMatch(/^TO-/);
});

// ---------------------------------------------------------------------------
// Test 2 — sold-out product has no "Add to cart" button
// ---------------------------------------------------------------------------
test('sold-out product shows sold-out label and no add-to-cart button', async ({ page }) => {
  // d03 = Dell XPS 13, stock = 0 in seed data
  await page.goto('/product/d03');

  // Sold-out label must be visible
  const soldOutEl = page.locator('.sold-out-text');
  await soldOutEl.waitFor({ state: 'visible' });
  await expect(soldOutEl).toBeVisible();

  // The button should exist but be disabled (not say "Add to cart")
  // The button text changes to "Sold out" — so getByRole with /add to cart/i returns 0
  await expect(
    page.getByRole('button', { name: /add to cart/i })
  ).toHaveCount(0);
});

// ---------------------------------------------------------------------------
// Test 3 — checkout validates required fields
// ---------------------------------------------------------------------------
test('checkout shows field errors when form is submitted empty', async ({ page }) => {
  // First add an in-stock product to cart via API shortcut through the UI
  // Use d09 (USB-C charger, stock=30, always available)
  await page.goto('/product/d09');
  await page.waitForSelector('button.btn-primary');

  const addBtn = page.locator('button.btn-primary');
  await addBtn.click();

  // Navigate directly to checkout (cart now has item)
  await page.waitForURL('**/cart');
  await page.goto('/checkout');
  await page.waitForSelector('.checkout-form');

  // Submit without filling anything
  await page.locator('button[type="submit"]').click();

  // At least one field-error must become visible
  const firstError = page.locator('.field-error').first();
  await firstError.waitFor({ state: 'visible' });
  await expect(firstError).toBeVisible();

  // Should still be on /checkout
  expect(page.url()).toContain('/checkout');
});
