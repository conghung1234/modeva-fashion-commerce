import { ObjectId } from "mongodb";
import { expect, test } from "@playwright/test";
import { ensureBuyer } from "../support/buyer";
import { ownedDatabase } from "./owned-database";

test("color photos follow the real selected SKU, retain model view across sizes and match the saved cart on mobile/desktop", async ({ page }) => {
  const fixtureIds = [new ObjectId(), new ObjectId()], linen = "200000000000000000000001";
  // Owned localhost receipt is mandatory; these two temporary variants never touch Atlas.
  await ownedDatabase(async db => {
    const source = await db.collection("skus").findOne({ _id: new ObjectId("300000000000000000000001") });
    if (!source) throw new Error("GALLERY_OWNED_FIXTURE_MISSING");
    await db.collection("skus").insertMany(fixtureIds.map((_id, i) => ({ ...source, _id, code: `SIM-GALLERY-NVY-${i ? "L" : "M"}`, sizeCode: i ? "L" : "M", colorCode: "NVY" })));
  });
  try {
    await ensureBuyer(page.request, "http://127.0.0.1:3200");
    const errors: string[] = []; page.on("pageerror", e => errors.push(e.message));
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 1000 }); await page.goto(`/san-pham/${linen}`);
      await expect(page.getByRole("heading", { name: "Sơ mi linen phom thoải mái", exact: true })).toBeVisible();
      await page.getByRole("button", { name: "Người mẫu AI", exact: true }).click();
      await expect(page.locator(".detail-main-image img")).toHaveAttribute("src", /demo-shirts-primary\.webp/);
      await page.getByRole("button", { name: "L / Kem", exact: true }).click();
      await expect(page.getByRole("button", { name: "Người mẫu AI", exact: true })).toHaveAttribute("aria-pressed", "true");
      await page.getByRole("button", { name: "M / Xanh đậm", exact: true }).click();
      await expect(page.locator(".detail-main-image img")).toHaveAttribute("src", /demo-shirts-secondary\.webp/);
      await expect(page.locator(".detail-main-image img")).toHaveAttribute("alt", /Xanh đậm.*người mẫu AI/);
      await expect.poll(() => page.locator(".detail-main-image img").evaluate(img => img instanceof HTMLImageElement && img.complete && img.naturalWidth > 0)).toBe(true);
      await page.getByLabel("Số lượng sản phẩm", { exact: true }).fill("2");
      await page.reload(); await expect(page.getByRole("button", { name: "M / Xanh đậm", exact: true })).toHaveAttribute("aria-pressed", "true");
      await expect(page.getByLabel("Số lượng sản phẩm", { exact: true })).toHaveValue("2");
      await expect(page.locator(".detail-main-image img")).toHaveAttribute("src", /demo-shirts-secondary\.webp/);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
    await page.getByRole("button", { name: "Thêm vào giỏ", exact: true }).click();
    await expect(page.getByText("Đã thêm sản phẩm vào giỏ hàng.", { exact: true })).toBeVisible();
    await page.getByRole("link", { name: "Xem giỏ hàng →", exact: true }).click();
    await expect(page.locator(".cart-thumbnail img")).toHaveAttribute("src", /demo-shirts-secondary\.webp/);
    await expect(page.locator(".cart-product")).toContainText("Xanh đậm");
    await expect(page.locator(".cart-product")).toContainText("459.000");
    await expect(page.getByRole("button", { name: "Thanh toán", exact: true })).toBeVisible();
    expect(errors).toEqual([]);
  } finally {
    await ownedDatabase(async db => { await db.collection("skus").deleteMany({ _id: { $in: fixtureIds } }); });
  }
});
