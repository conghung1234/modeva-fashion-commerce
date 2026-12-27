import {describe,it,expect} from "vitest";
import {colorName} from "../../src/lib/product-colors";
describe("customer color names",()=>{
 it("shows full Vietnamese names for shopping choices",()=>{expect(colorName("BLU")).toBe("Xanh dương");expect(colorName("CRM")).toBe("Kem");expect(colorName("BLK")).toBe("Đen");expect(colorName("BWS")).toBe("Kẻ xanh trắng");});
 it("handles case and unknown catalog codes without presenting abbreviations as names",()=>{expect(colorName(" nvy ")).toBe("Xanh đậm");expect(colorName("NEWCOLOR")).toBe("Màu chưa có tên");});
});
