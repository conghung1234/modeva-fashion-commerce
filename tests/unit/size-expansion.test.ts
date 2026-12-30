import { describe, expect, it } from "vitest";
import { guide } from "../../database/catalogue-input";
import {
  buildSizeGuide,
  expandedSkuCode,
  garmentCategory,
  sortSkusBySize,
  standardSizes,
} from "../../src/lib/size-expansion";

describe("size expansion helpers", () => {
  it("sorts SKUs in canonical S-to-XXL order within each color while preserving color order", () => {
    const input = [
      { id: "1", sizeCode: "M", colorCode: "SAND" },
      { id: "2", sizeCode: "L", colorCode: "SAND" },
      { id: "3", sizeCode: "M", colorCode: "BLK" },
      { id: "4", sizeCode: "XXL", colorCode: "SAND" },
      { id: "5", sizeCode: "S", colorCode: "SAND" },
      { id: "6", sizeCode: "XL", colorCode: "SAND" },
      { id: "7", sizeCode: "S", colorCode: "BLK" },
      { id: "8", sizeCode: "XL", colorCode: "BLK" },
    ];
    expect(sortSkusBySize(input).map(s => `${s.colorCode}:${s.sizeCode}`)).toEqual([
      "SAND:S",
      "SAND:M",
      "SAND:L",
      "SAND:XL",
      "SAND:XXL",
      "BLK:S",
      "BLK:M",
      "BLK:XL",
    ]);
  });

  it("generates unique schema-valid SKU codes across standard sizes and collisions", () => {
    const used = new Set(["LOOKBOOK-1-CAMEL-M", "LOOKBOOK-1-CAMEL-L", "VERY-LONG-PRODUCT-PREFIX-WITH-EXTRA-CHARS-BLK-M"]);
    const sCode = expandedSkuCode("LOOKBOOK-1-CAMEL-M", "M", "S", used);
    const xlCode = expandedSkuCode("LOOKBOOK-1-CAMEL-M", "M", "XL", used);
    const dupCode = expandedSkuCode("LOOKBOOK-1-CAMEL-M", "M", "S", used);
    const longCode = expandedSkuCode("VERY-LONG-PRODUCT-PREFIX-WITH-EXTRA-CHARS-BLK-M", "M", "XXL", used);

    expect(sCode).toBe("LOOKBOOK-1-CAMEL-S");
    expect(xlCode).toBe("LOOKBOOK-1-CAMEL-XL");
    expect(dupCode).toBe("LOOKBOOK-1-CAMEL-S-2");
    for (const code of [sCode, xlCode, dupCode, longCode]) {
      expect(code).toMatch(/^[A-Z0-9-]{3,40}$/);
    }
  });

  it("classifies garment categories and builds schema-valid 5-size guides", () => {
    expect(garmentCategory({ name: "Bộ liền thân Cánh Cụt", slug: "bo-lien-than-canh-cut" })).toBe("onesie");
    expect(garmentCategory({ name: "Đầm dài tay màu nâu taupe", slug: "dam-dai-tay-nau-taupe" })).toBe("dress");
    expect(garmentCategory({ name: "Quần tây ống suông", slug: "quan-tay-ong-suong" })).toBe("bottom");
    expect(garmentCategory({ name: "Bộ sơ mi trắng và quần suông màu cát", slug: "bo-so-mi-trang-quan-suong-cat" })).toBe("top");
    expect(garmentCategory({ name: "Áo khoác camel", slug: "ao-khoac-camel" })).toBe("top");

    const samples = [
      { name: "Áo sơ mi lụa", slug: "ao-so-mi-lua", sizeGuide: null },
      { name: "Quần ống suông", slug: "quan-ong-suong", sizeGuide: null },
      { name: "Đầm lụa trơn", slug: "dam-lua-tron", sizeGuide: null },
      { name: "Bộ liền thân Gấu Trúc", slug: "bo-lien-than-gau-truc", sizeGuide: null },
    ];
    for (const sample of samples) {
      const built = buildSizeGuide(sample, standardSizes);
      expect(() => guide.parse(built)).not.toThrow();
      expect([...new Set(built.rows.map(r => r.sizeCode))]).toEqual([...standardSizes]);
      expect(built.rows).toHaveLength(15);
    }
  });
});
