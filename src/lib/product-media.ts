import { publicAssets } from "./assets";
import type { Product, Sku } from "./catalogue-ui";
import { colorName } from "./product-colors";
import productBindings from "./try-on-products.json" with { type: "json" };
import { editorialProducts } from "./editorial-catalogue";

type Binding = { assetKey: string; group: string; panel: number; primary: string; secondary: string };
export type ProductImage = { id: string; src: string; panel: number; alt: string; credit: string; kind: "original" | "model"; colorCode: string | null };
const bindings: Record<string, Binding> = productBindings;

// Supplements an already-public projection. This is never a product/SKU data source.
function bindingFor(product: Product) {
  const binding = bindings[product.id];
  return binding && publicAssets[binding.assetKey] && product.media?.some(m => m.assetKey === binding.assetKey) ? binding : null;
}
export function productImages(product: Product, colorCode: string): ProductImage[] {
  const binding = bindingFor(product);
  const editorial = editorialProducts.find(p=>p.id===product.id&&p.color===colorCode);
  const actualColor = (product.skus as Sku[]).some(s => s.colorCode === colorCode);
  const kind = binding && actualColor ? colorCode === binding.primary ? "primary" : colorCode === binding.secondary ? "secondary" : null : null;
  const originals: ProductImage[] = (product.media ?? []).flatMap(m => {
    const asset = publicAssets[m.assetKey];
    return asset ? [{ ...asset, id: m.assetKey, alt: m.alt, credit: m.credit, kind: "original" as const, colorCode: actualColor && (binding && kind === "primary" || editorial?.assetKey===m.assetKey) ? colorCode : null }] : [];
  });
  if (!kind || !binding) return originals;
  const model: ProductImage = { id: `${binding.group}-${kind}-${binding.panel}`, src: `/media/try-on/${binding.group}-${kind}.webp`, panel: binding.panel,
    alt: `${product.name} · ${colorName(colorCode)} · người mẫu AI minh họa phom mặc`, credit: "MODEVA / OpenAI imagegen", kind: "model", colorCode };
  // Only the bound original is known to depict the primary color. Other media stay unclassified.
  return kind === "primary" ? [...originals.map(m => ({ ...m, colorCode: m.id === binding.assetKey ? colorCode : null })), model] : [model];
}
export function productThumbnail(product: Product, colorCode: string) {
  const images = productImages(product, colorCode);
  const binding = bindingFor(product);
  const image = images.find(m => m.colorCode === colorCode) ?? (!binding ? images[0] : null);
  return image ? { src: image.src, panel: image.panel, alt: image.alt } : null;
}
export function productModelThumbnail(product: Product) {
  const binding = bindingFor(product);
  if (!binding) return null;
  return productImages(product, binding.primary).find(m => m.kind === "model" && m.colorCode === binding.primary) ?? null;
}
export function productDescription(product: Product) {
  const description = product.description ?? "";
  const colors = [...new Set((product.skus as Sku[]).map(s => s.colorCode))];
  const complete = colors.length > 0 && colors.every(color => productImages(product, color).some(m => m.kind === "model" && m.colorCode === color));
  // Keep stored source/history and simulation disclosures; remove only this obsolete media claim.
  return complete ? description.replace("; màu còn lại chưa có ảnh riêng.", ".") : description;
}
