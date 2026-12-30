import { execFileSync } from "node:child_process";
import { mkdir } from "node:fs/promises";
import fs from "node:fs";
import { expect, test } from "@playwright/test";
const evidence = process.env.MODEVA_FOUNDATION_EVIDENCE ?? "docs/09-development/evidence/p09-01";

test("home reads the seeded catalogue, navigation and disclosure work", async ({ page, request }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Nghệ Thuật Của\s*Sự Tĩnh Lặng/ })).toBeVisible();
  await expect(page.locator("#bo-suu-tap, .novelty-collection")).toHaveCount(0);
  const catalogue = await request.get("/api/v1/catalogue/products?q=linen");
  expect(catalogue.status()).toBe(200);
  const linen = (await catalogue.json()).data.items.find((p: {id:string})=>p.id==="200000000000000000000001");
  expect(linen.name).toBe("Sơ mi linen phom thoải mái");
  expect(linen.skus.some((s:{priceVnd:string})=>s.priceVnd==="459000")).toBe(true);
  expect(linen.description).toMatch(/Sản phẩm và mức giá mô phỏng/);
  await page.getByRole("link", { name: "Mua sắm ngay" }).click();
  await expect(page).toHaveURL(/\/dang-nhap\?/);
  expect(new URL(page.url()).searchParams.get("next")).toBe("/san-pham");
  await page.goto("/");
  await expect(page.getByRole("contentinfo")).toContainText("Copyright © 2026 MODEVA. All rights reserved.");
  await expect(page.locator(".footer-disclosure")).toHaveCount(0);
  const ready = await request.get("/api/health/ready");
  expect(ready.status()).toBe(200);
  expect(ready.headers()["cache-control"]).toBe("no-store");
  const json = await ready.json();
  expect(json).toMatchObject({ status: "ready", simulation: true });
  expect(JSON.stringify(json)).not.toMatch(/mongodb:\/\/|modeva_demo|policyBindings|lookupVerifier/);
  expect((await request.post("/api/health/ready")).status()).toBe(405);
  await page.getByRole("button", { name: "Mở tìm kiếm", exact: true }).click();
  await expect(page).toHaveURL(/\/dang-nhap\?reason=required/);
  await page.goto("/");
  await page.getByRole("banner").getByRole("link", { name: "Tài khoản", exact: true }).click();
  await expect(page).toHaveURL(/\/dang-nhap\?/);
  expect(new URL(page.url()).searchParams.get("next")).toBe("/tai-khoan");
  expect(errors).toEqual([]);
});

test("desktop and mobile layout preserve the design system", async ({ page }) => {
  await mkdir(evidence, { recursive: true });
  test.setTimeout(120000);
  const customer = JSON.parse(fs.readFileSync(".credentials/foundation-e2e.json", "utf8")).accounts.find((account: { role: string }) => account.role === "Customer");
  await page.goto("/dang-nhap");
  await page.getByLabel("Email", { exact: true }).fill(customer.email);
  await page.getByLabel("Mật khẩu", { exact: true }).fill(customer.password);
  await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
  await expect(page).toHaveURL(/\/tai-khoan$/);
  for (const width of [320, 375, 390, 430, 768, 1280, 1366, 1440, 1920]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/");
    await expect(page.getByRole("heading", { name: /Nghệ Thuật Của\s*Sự Tĩnh Lặng/ })).toBeVisible();
    await expect(page.locator("#bo-suu-tap, .novelty-collection")).toHaveCount(0);
    await page.evaluate(() => document.fonts.ready);
    // Editorial images are lazy loaded. Exercise the real scroll path before
    // checking decoded assets rather than forcing eager loading in the product.
    for (const image of await page.locator("main img").all()) {
      await image.scrollIntoViewIfNeeded();
      await image.evaluate(el => (el as HTMLImageElement).decode());
    }
    await page.evaluate(() => window.scrollTo(0,0));
    await expect.poll(() => page.locator("img").evaluateAll((images) => images.every((image) => image instanceof HTMLImageElement && image.complete && image.naturalWidth > 0))).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await expect(page.locator(".stitch-hero")).toHaveCSS("color", "rgb(255, 255, 255)");
    await expect(page.locator(".stitch-header .brand img")).toHaveAttribute("alt", "MODEVA — Fashion & Everyday");
    await expect(page.locator(".stitch-header .brand img")).toHaveAttribute("src", /modeva-logo-light/);
    await expect(page.locator(".stitch-header .brand")).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    if (width < 1024) {
      await page.getByRole("button", { name: "Mở menu", exact: true }).click();
      await expect(page.getByRole("navigation", { name: "Menu cửa hàng" })).toBeVisible();
      await expect(page.getByRole("navigation", { name: "Menu cửa hàng" }).getByRole("link", { name: "Vận hành", exact: true })).toHaveAttribute("href", "/van-hanh");
      await page.getByRole("button", { name: "Đóng menu", exact: true }).press("Escape");
      await expect(page.getByRole("navigation", { name: "Menu cửa hàng" })).toBeHidden();
    }
    await page.getByRole("button", { name: "Mở tìm kiếm", exact: true }).click();
    await expect(page.getByRole("search")).toBeVisible();
    await expect(page.getByLabel("Tìm nhanh sản phẩm")).toBeFocused();
    await page.getByLabel("Tìm nhanh sản phẩm").press("Escape");
    await expect(page.getByRole("search")).toBeHidden();
    await page.screenshot({ path: `${evidence}/home-${width}.png`, fullPage: true });
  }
});

test("status page queries the API and keyboard navigation has a visible skip link", async ({ page }) => {
  await page.goto("/trang-thai");
  await expect(page).toHaveURL(/\/dang-nhap\?/);
  expect(new URL(page.url()).searchParams.get("next")).toBe("/trang-thai");
  const customer = JSON.parse(fs.readFileSync(".credentials/foundation-e2e.json", "utf8")).accounts.find((account: { role: string }) => account.role === "Customer");
  await page.getByLabel("Email", { exact: true }).fill(customer.email);
  await page.getByLabel("Mật khẩu", { exact: true }).fill(customer.password);
  await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
  await expect(page).toHaveURL(/\/trang-thai$/);
  await expect(page.getByRole("heading", { name: "Nền tảng đã kết nối" })).toBeVisible();
  await page.getByRole("button", { name: "Kiểm tra lại" }).click();
  await expect(page.getByRole("heading", { name: "Nền tảng đã kết nối" })).toBeVisible();
  await page.screenshot({ path: `${evidence}/status-ready.png`, fullPage: true });
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Đến nội dung chính" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#noi-dung$/);
  await page.goto("/duong-dan-khong-ton-tai");
  await expect(page.getByRole("heading", { name: "Một lối rẽ khác." })).toBeVisible();
  await page.getByRole("link", { name: "Về trang chủ", exact: true }).click();
  await expect(page.getByRole("heading", { name: /Nghệ Thuật Của\s*Sự Tĩnh Lặng/ })).toBeVisible();
});

test("real database outage returns503 without fake catalogue; recovery succeeds", async ({ page, request }) => {
  test.setTimeout(90000);
  try {
    execFileSync("docker", ["compose", "stop", "mongo"], { stdio: "pipe" });
    await expect.poll(async () => (await request.get("/api/health/ready")).status(), { timeout: 20000 }).toBe(503);
    expect((await request.get("/api/health/live")).status()).toBe(200);
    await page.goto("/trang-thai");
    await expect(page).toHaveURL(/\/dang-nhap\?/); expect(new URL(page.url()).searchParams.get("next")).toBe("/trang-thai");
    await page.screenshot({ path: `${evidence}/status-unavailable.png`, fullPage: true });
    await page.goto("/");
    await expect(page.getByText("Chưa tải được gợi ý. Vui lòng thử lại.", {exact:true})).toBeVisible({ timeout: 15000 });
    expect((await request.get("/api/v1/catalogue/products")).status()).toBeGreaterThanOrEqual(500);
    await expect(page.getByRole("heading", { name: "Sơ mi linen phom thoải mái" })).toHaveCount(0);
    await page.goto("/thong-tin/returns");
    await expect(page).toHaveURL(/\/dang-nhap\?/);
    expect(new URL(page.url()).searchParams.get("next")).toBe("/thong-tin/returns");
  } finally {
    execFileSync("node", ["scripts/db-up.mjs"], { stdio: "pipe", timeout: 60000 });
  }
  await expect.poll(async () => (await request.get("/api/health/ready")).status(), { timeout: 20000 }).toBe(200);
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Nghệ Thuật Của\s*Sự Tĩnh Lặng/ })).toBeVisible();
    await expect(page.locator("#bo-suu-tap, .novelty-collection")).toHaveCount(0);
  const recovered = await request.get("/api/v1/catalogue/products?q=linen");
  expect(recovered.status()).toBe(200);
  expect((await recovered.json()).data.items.some((p:{id:string})=>p.id==="200000000000000000000001")).toBe(true);
  const customer = JSON.parse(fs.readFileSync(".credentials/foundation-e2e.json", "utf8")).accounts.find((account: { role: string }) => account.role === "Customer");
  await page.goto("/thong-tin/returns");
  await expect(page).toHaveURL(/\/dang-nhap\?/);
  await page.getByLabel("Email", { exact: true }).fill(customer.email);
  await page.getByLabel("Mật khẩu", { exact: true }).fill(customer.password);
  await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
  await expect(page).toHaveURL(/\/thong-tin\/returns$/);
  await expect(page.locator(".information-article")).toContainText("30 ngày kể từ ngày nhận hàng");
});
