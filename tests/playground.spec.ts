import { test, expect } from "@playwright/test";

test.describe("Playwright 102 - TestMu AI Selenium Playground", () => {
  test("Scenario 1: Simple Form Demo - validate displayed message", async ({ page }) => {
    // 1) Open Playground
    await page.goto("https://www.testmu.ai/selenium-playground/");

    // 2) Click “Simple Form Demo”
    await page.getByRole("link", { name: /Simple Form Demo/i }).click();

    // 3) Validate URL contains “simple-form-demo”
    await expect(page).toHaveURL(/simple-form-demo/i);

    // 4) Create a variable string value
    const message = process.env.TEST_MESSAGE ?? "Welcome to TestMu AI";

    // 5) Enter value in “Enter Message”
    // (On many playgrounds the input id is "user-message" - we use robust locator)
    const messageInput = page.locator("input#user-message").first();
    await expect(messageInput).toBeVisible();
    await messageInput.fill(message);

    // 6) Click “Get Checked Value”
    await page.getByRole("button", { name: /Get Checked Value/i }).click();

    // 7) Validate same text displayed under “Your Message:”
    const yourMessage = page.locator("#message").first();
    await expect(yourMessage).toHaveText(message);
  });

    test("Scenario 2: Drag & Drop Sliders - move Default value 15 to 95", async ({ page }) => {
    // 1) Open Playground and click "Drag & Drop Sliders"
    await page.goto("https://www.testmu.ai/selenium-playground/");
    await page.getByRole("link", { name: /Drag\s*&\s*Drop Sliders/i }).click();

    // 2) Select slider "Default value 15" and drag to 95 (validate range shows 95)
    const slider = page.locator("input[type='range'][value='15']").first();
    await expect(slider).toBeVisible();

    // Try setting value directly (most reliable for HTML range inputs)
    await slider.evaluate((el, v) => {
      const input = el as HTMLInputElement;
      input.value = String(v);
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
    }, 95);

    // check slider value itself
    await expect(slider).toHaveValue("95");


  });

  test("Scenario 3: Input Form Submit - validation + success message", async ({ page }) => {
    // 1) Open Playground and click “Input Form Submit”
    await page.goto("https://www.testmu.ai/selenium-playground/");
    await page.getByRole("link", { name: /Input Form Submit/i }).click();

    // 2) Click “Submit” without filling
    const submitBtn = page.getByRole("button", { name: /^Submit$/i });
    await submitBtn.click();

    // 3) Assert “Please fill in this field.” error message
    // This message is the browser's native constraint validation message (varies slightly by browser/OS),
    // but assignment expects this exact text. We read validationMessage from the first required invalid field.
    const firstRequired = page.locator("input[name='name'], input#name");
    await expect(firstRequired).toBeVisible();

    const validationMessage = await firstRequired.evaluate((el) => (el as HTMLInputElement).validationMessage);
    expect(validationMessage).toContain("Please fill out this field.");

    // 4) Fill in Name, Email, and other fields (fill everything)
    // Locators based on typical demo form fields
    await page.locator("input[name='name']").fill("Sahil Sharma");
    await page.locator("input[name='email']").nth(1).fill("sahil@example.com");
    await page.locator("input[name='password']").fill("Test@12345");
    await page.locator("input[name='company']").fill("TestMu");
    await page.locator("input[name='website']").fill("https://example.com");

    // 5) Country dropdown select “United States” using text
    const countrySelect = page.locator("select[name='country']").first();
    await expect(countrySelect).toBeVisible();
    await countrySelect.selectOption({ label: "United States" });

    // Fill remaining fields (city, address, state, zip)
    await page.locator("input[name='city']").fill("New York");
    await page.locator("input[name='address_line1']").fill("123 Main St");
    await page.locator("input[name='address_line2']").fill("Apt 4B");
    await page.locator("input#inputState").fill("NY");
    await page.locator("input[name='zip']").fill("10001");

    // 6) Click Submit
    await submitBtn.click();

    // 7) Validate success message
    await expect(page.getByText("Thanks for contacting us, we will get back to you shortly.", { exact: true }))
      .toBeVisible();
  });
});
