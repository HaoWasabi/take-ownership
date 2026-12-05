import { test, expect } from '@playwright/test';

// ---------------------------------------------------------------------------
// Test 1 — place an order end to end
// ---------------------------------------------------------------------------
test('place an order end to end', async ({ page }) => {
  // Home page — wait for product grid
  await page.goto('/');
  await expect(page.locator('.product-card').first()).toBeVisible();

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

  // Product detail page — wait for the Add to cart button, click it
  // The button shows "Added!" briefly but stays on the same page
  const addBtn = page.locator('button.btn-primary');
  await expect(addBtn).toBeVisible();
  await addBtn.click();

  // After adding, the button briefly says "Added!" — wait for it then
  // navigate to cart via the header cart link
  await expect(addBtn).toHaveText(/Added!|Add to cart|Sold out/);
  await page.locator('.cart-link').click();

  // Cart page — wait for checkout button
  await page.waitForURL('**/cart');
  const checkoutBtn = page.locator('.cart-summary a.btn-primary');
  await expect(checkoutBtn).toBeVisible();
  await checkoutBtn.click();

  // Checkout page — fill form with stable id selectors
  await page.waitForURL('**/checkout');
  await expect(page.locator('#customer_name')).toBeVisible();

  await page.fill('#customer_name', 'Test Buyer');
  await page.fill('#customer_phone', '0901234567');
  await page.fill('#customer_email', 'buyer@example.com');
  await page.fill('#customer_address', '123 Test Street, Hanoi');

  // Submit the order
  await page.locator('button[type="submit"]').click();

  // Confirmation page — URL and order code
  await page.waitForURL('**/confirmation');
  await expect(page.locator('.confirmation-code')).toBeVisible();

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
  await expect(page.locator('.sold-out-text')).toBeVisible();

  // Button text is "Sold out", not "Add to cart"
  await expect(
    page.getByRole('button', { name: /add to cart/i })
  ).toHaveCount(0);
});

// ---------------------------------------------------------------------------
// Test 3 — checkout validates required fields
// ---------------------------------------------------------------------------
test('checkout shows field errors when form is submitted empty', async ({ page }) => {
  // Add an in-stock product via the UI — d09 (USB-C charger, stock=30)
  await page.goto('/product/d09');
  await expect(page.locator('button.btn-primary')).toBeVisible();

  // Click Add to cart — stays on product page
  await page.locator('button.btn-primary').click();

  // Navigate to cart via header link, then to checkout
  await page.locator('.cart-link').click();
  await page.waitForURL('**/cart');
  await page.goto('/checkout');
  await expect(page.locator('.checkout-form')).toBeVisible();

  // Submit without filling anything
  await page.locator('button[type="submit"]').click();

  // At least one field-error must appear
  await expect(page.locator('.field-error').first()).toBeVisible();

  // Must still be on /checkout
  expect(page.url()).toContain('/checkout');
});
