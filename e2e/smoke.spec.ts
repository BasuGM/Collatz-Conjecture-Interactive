import { expect, test } from "@playwright/test";

test("landing actions open the studio and the lessons", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("hero-title")).toHaveText("Collatz");
  await page.getByTestId("start-exploring").click();
  await expect(page).toHaveURL(/\/studio/);
  await page.goto("/");
  await page.getByTestId("learn-more").click();
  await expect(page).toHaveURL(/\/learn/);
});

test("studio computes 27 and shares a new start", async ({ page }) => {
  await page.goto("/studio?n=27");
  await expect(page.getByTestId("studio-stopping")).toHaveText("111");
  await expect(page.getByTestId("studio-peak")).toHaveText("9,232");
  await page.getByTestId("studio-input").fill("6");
  await page.getByTestId("studio-run").click();
  await expect(page.getByTestId("studio-stopping")).toHaveText("8");
  await expect(page).toHaveURL(/n=6/);
});

test("learn advances one chapter", async ({ page }) => {
  await page.goto("/learn");
  await expect(page.getByTestId("learn-title")).toHaveText(/Odd and even/i);
  await page.getByTestId("learn-next").click();
  await expect(page.getByTestId("learn-title")).toHaveText(/Two rules/i);
});

test("mystery separates evidence from proof", async ({ page }) => {
  await page.goto("/mystery");
  await expect(page.getByTestId("mystery-evidence")).toContainText(/not a proof/i);
});
