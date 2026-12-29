import fs from "node:fs";
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { atlasTile } from "../../src/lib/assets";
import { productDescription, productImages, productThumbnail, productModelThumbnail } from "../../src/lib/product-media";
import type { Product } from "../../src/lib/catalogue-ui";
import bindings from "../../src/lib/try-on-products.json";
import atlases from "../../src/lib/try-on-atlases.json";

const penguin: Product = { id: "510000000000000000000063", version: "1", name: "Bộ liền thân Cánh Cụt", slug: "canh-cut", categoryIds: [], sizeGuide: null,
  description: "Áo nối liền hai ống quần. Ảnh AI minh họa màu đen; màu còn lại chưa có ảnh riêng. Giá và số đo mô phỏng, chưa mở bán.",
  media: [{ assetKey: "COLL-ONESIES-CREATURES-4", alt: "Cánh Cụt màu đen", credit: "MODEVA" }],
  skus: [{ id: "black-m", code: "BLK-M", sizeCode: "M", colorCode: "BLK", priceVnd: "1090000" }, { id: "brown-l", code: "BRN-L", sizeCode: "L", colorCode: "BRN", priceVnd: "1090000" }] };

describe("published product color illustrations", () => {
  it("uses a source-bound primary model preview only while that color and media remain public", () => {
    expect(productModelThumbnail(penguin)).toMatchObject({kind:"model",colorCode:"BLK",panel:3});
    expect(productModelThumbnail({...penguin,skus:penguin.skus.slice(1)})).toBeNull();
    expect(productModelThumbnail({...penguin,id:"unbound"})).toBeNull();
    expect(productModelThumbnail({...penguin,media:[]})).toBeNull();
  });
  it("keeps the original and primary on-model photo, switches brown to its own photo and cart tile", () => {
    const black = productImages(penguin, "BLK");
    expect(black.map(m => m.kind)).toEqual(["original", "model"]);
    expect(black[0]).toMatchObject({ src: "/media/collections/onesies-creatures.png", panel: 3, alt: "Cánh Cụt màu đen" });
    const brown = productImages(penguin, "BRN");
    expect(brown).toHaveLength(1); expect(brown[0]).toMatchObject({ kind: "model", colorCode: "BRN", src: "/media/try-on/onesies-creatures-secondary.webp", panel: 3 });
    expect(brown[0].alt).toContain("Nâu"); expect(productThumbnail(penguin, "BRN")).toMatchObject({ src: brown[0].src, panel: 3 });
  });
  it("does not invent an unavailable color or apply a binding to a changed product/reference", () => {
    const onlyBlack = { ...penguin, skus: penguin.skus.slice(0, 1) };
    expect(productImages(onlyBlack, "BRN").some(m => m.kind === "model")).toBe(false);
    expect(productThumbnail(onlyBlack, "BRN")).toBeNull();
    for (const p of [{ ...penguin, id: "different-product" }, { ...penguin, media: [{ assetKey: "SIM-LINEN-01", alt: "Other", credit: "MODEVA" }] }]) {
      expect(productImages(p, "BLK").some(m => m.kind === "model")).toBe(false);
      expect(productDescription(p)).toBe(p.description);
    }
    expect(productImages({ ...penguin, media: [] }, "BLK")).toEqual([]);
  });
  it("removes only the obsolete media claim when all actual colors have images, retaining disclosures and source text", () => {
    expect(productDescription(penguin)).toBe("Áo nối liền hai ống quần. Ảnh AI minh họa màu đen. Giá và số đo mô phỏng, chưa mở bán.");
    expect(penguin.description).toContain("chưa có ảnh riêng");
    const future = { ...penguin, skus: [...penguin.skus, { id: "future", code: "RED", sizeCode: "M", colorCode: "RED" }] };
    expect(productDescription(future)).toBe(penguin.description);
    expect(productImages(future, "RED").every(m => m.colorCode === null)).toBe(true);
    expect(productThumbnail(future, "RED")).toBeNull();
  });
  it("covers all 160 bindings with hash-verified WebP sheets, source provenance and valid equal-cell crops", () => {
    expect(Object.keys(bindings)).toHaveLength(160); expect(Object.keys(atlases)).toHaveLength(40);
    const manifest = JSON.parse(fs.readFileSync("public/media/try-on/manifest.json", "utf8"));
    expect(manifest.sheets).toHaveLength(40);
    for (const sheet of manifest.sheets) {
      const bytes = fs.readFileSync(`public${sheet.path}`);
      expect(bytes.toString("ascii", 8, 12)).toBe("WEBP");
      expect(createHash("sha256").update(bytes).digest("hex")).toBe(sheet.sha256);
      expect(bytes.length).toBe(sheet.bytes);
      expect(createHash("sha256").update(fs.readFileSync(`public${sheet.reference}`)).digest("hex")).toBe(sheet.referenceSha256);
      expect(atlasTile(sheet.path, sheet.usedPanels - 1)?.cellAspect).toBeCloseTo((sheet.width / sheet.columns) / (sheet.height / sheet.rows));
    }
    for (const [id, b] of Object.entries(bindings)) {
      const p = { ...penguin, id, media: [{ assetKey: b.assetKey, alt: "Original", credit: "MODEVA" }], skus: [b.primary, b.secondary].map(colorCode => ({ id: colorCode, code: colorCode, colorCode, sizeCode: "M" })) };
      for (const color of [b.primary, b.secondary]) {
        const image = productImages(p, color).find(m => m.kind === "model")!;
        expect(image).toBeDefined(); expect(image.panel).toBe(b.panel);
        const tile = atlasTile(image.src, image.panel)!; expect(tile.column).toBeLessThan(tile.columns); expect(tile.row).toBeLessThan(tile.rows);
      }
    }
  });
});
