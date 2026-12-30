export const standardSizes = ["S", "M", "L", "XL", "XXL"] as const;
export const sizeExpansionSource = "SIM-SIZE-EXPANSION-20261230:1";
export const sizeExpansionReference = "SIM-SIZE-EXPANSION-20261230";
export const sizeExpansionAction = "owner_approved_size_expansion_20261230";
export const sizeExpansionDefaultDb = "modeva_restore_c84f26b910ae735d";
export const sizeExpansionQtyPerVariant = 10;

const canonicalOrder = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "2XL", "3XL"] as const;

export function sizeOrder(sizeCode: string) {
  const index = canonicalOrder.indexOf(sizeCode.toUpperCase() as (typeof canonicalOrder)[number]);
  return index === -1 ? canonicalOrder.length : index;
}

export function sortSkusBySize<T extends { sizeCode: string; colorCode: string }>(skus: readonly T[]): T[] {
  const colorRank = new Map<string, number>();
  for (const sku of skus) {
    if (!colorRank.has(sku.colorCode)) colorRank.set(sku.colorCode, colorRank.size);
  }
  return [...skus].sort((a, b) => {
    const colorDiff = (colorRank.get(a.colorCode) ?? 0) - (colorRank.get(b.colorCode) ?? 0);
    if (colorDiff !== 0) return colorDiff;
    const sizeDiff = sizeOrder(a.sizeCode) - sizeOrder(b.sizeCode);
    if (sizeDiff !== 0) return sizeDiff;
    return a.sizeCode.localeCompare(b.sizeCode);
  });
}

function sanitizeCodePart(raw: string) {
  return raw.toUpperCase().replace(/[^A-Z0-9-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
}

export function expandedSkuCode(existingCode: string, existingSize: string, targetSize: string, usedCodes: Set<string>) {
  const cleanCode = sanitizeCodePart(existingCode);
  const cleanExistingSize = sanitizeCodePart(existingSize);
  const cleanTargetSize = sanitizeCodePart(targetSize);
  const suffix = `-${cleanExistingSize}`;
  const stem = cleanExistingSize && cleanCode.endsWith(suffix)
    ? cleanCode.slice(0, -suffix.length)
    : cleanCode;
  const maxStemLen = Math.max(1, 40 - cleanTargetSize.length - 1);
  const baseStem = (stem || "SKU").slice(0, maxStemLen).replace(/-+$/g, "") || "SKU";
  let candidate = `${baseStem}-${cleanTargetSize}`;
  if (candidate.length < 3) candidate = `SKU-${cleanTargetSize}`;
  let counter = 2;
  while (usedCodes.has(candidate)) {
    const counterSuffix = `-${cleanTargetSize}-${counter}`;
    const trimmed = baseStem.slice(0, Math.max(1, 40 - counterSuffix.length)).replace(/-+$/g, "") || "SKU";
    candidate = `${trimmed}${counterSuffix}`;
    counter += 1;
  }
  usedCodes.add(candidate);
  return candidate;
}

export type GarmentCategory = "onesie" | "dress" | "bottom" | "top";

type ProductHint = {
  name: string;
  slug: string;
  sizeGuide?: { rows?: readonly { label: string }[] } | null;
};

export function garmentCategory(product: ProductHint): GarmentCategory {
  const text = `${product.name} ${product.slug}`.toLowerCase();
  if (/liền thân|lien-than|jumpsuit|onesie/.test(text)) return "onesie";
  if (/(?:^|[\s-])(đầm|dam|váy liền|vay-lien)(?:$|[\s-])/.test(text)) return "dress";
  const labels = new Set((product.sizeGuide?.rows ?? []).map(r => r.label.toLowerCase()));
  const startsAsOutfitOrTop = /^(?:bộ|bo-|áo|ao-|đầm|dam-|set\b|suit\b|blazer\b|trench\b)/.test(text.trim());
  if (labels.has("vòng eo") && !labels.has("vòng ngực") && !startsAsOutfitOrTop) return "bottom";
  if (/^(?:quần|quan-|chân váy|chan-vay-)/.test(text.trim())) return "bottom";
  if (/(?:quần|chân váy|chan-vay|jean|short|skirt|trouser)/.test(text) && !/(?:bộ|bo-|áo|ao-|suit|trench|blazer|coat|set)/.test(text)) {
    return "bottom";
  }
  if (/(?:^|[\s-])(váy|vay)(?:$|[\s-])/.test(text) && !/(?:chân váy|chan-vay)/.test(text)) return "dress";
  return "top";
}

type MeasurementTable = {
  label: string;
  values: Record<string, string>;
}[];

const measurementTables: Record<GarmentCategory, MeasurementTable> = {
  top: [
    { label: "Vòng ngực", values: { XS: "88", S: "92", M: "96", L: "100", XL: "104", XXL: "108", "2XL": "108", "3XL": "112" } },
    { label: "Rộng vai", values: { XS: "40", S: "42", M: "44", L: "46", XL: "48", XXL: "50", "2XL": "50", "3XL": "52" } },
    { label: "Chiều dài", values: { XS: "64", S: "66", M: "68", L: "70", XL: "72", XXL: "74", "2XL": "74", "3XL": "76" } },
  ],
  bottom: [
    { label: "Vòng eo", values: { XS: "64", S: "68", M: "72", L: "76", XL: "80", XXL: "84", "2XL": "84", "3XL": "88" } },
    { label: "Vòng mông", values: { XS: "88", S: "92", M: "96", L: "100", XL: "104", XXL: "108", "2XL": "108", "3XL": "112" } },
    { label: "Chiều dài", values: { XS: "86", S: "88", M: "90", L: "92", XL: "94", XXL: "96", "2XL": "96", "3XL": "98" } },
  ],
  dress: [
    { label: "Vòng ngực", values: { XS: "80", S: "84", M: "88", L: "92", XL: "96", XXL: "100", "2XL": "100", "3XL": "104" } },
    { label: "Vòng eo", values: { XS: "62", S: "66", M: "70", L: "74", XL: "78", XXL: "82", "2XL": "82", "3XL": "86" } },
    { label: "Chiều dài", values: { XS: "109", S: "112", M: "115", L: "118", XL: "121", XXL: "124", "2XL": "124", "3XL": "127" } },
  ],
  onesie: [
    { label: "Vòng ngực", values: { XS: "88", S: "92", M: "96", L: "100", XL: "104", XXL: "108", "2XL": "108", "3XL": "112" } },
    { label: "Vòng eo", values: { XS: "70", S: "74", M: "78", L: "82", XL: "86", XXL: "90", "2XL": "90", "3XL": "94" } },
    { label: "Chiều dài", values: { XS: "140", S: "144", M: "148", L: "152", XL: "156", XXL: "160", "2XL": "160", "3XL": "164" } },
  ],
};

export function buildSizeGuide(product: ProductHint, sizes: readonly string[]) {
  const category = garmentCategory(product);
  const table = measurementTables[category];
  const orderedSizes = [...new Set(sizes)].sort((a, b) => {
    const diff = sizeOrder(a) - sizeOrder(b);
    return diff !== 0 ? diff : a.localeCompare(b);
  });
  const rows = orderedSizes.flatMap(sizeCode =>
    table.map(metric => ({
      sizeCode,
      label: metric.label,
      valueText: metric.values[sizeCode.toUpperCase()] ?? metric.values.M,
      unit: "cm" as const,
    })),
  );
  return {
    rows,
    method: "Số đo quy chuẩn mô phỏng theo 5 size S–XXL (đo phẳng, sai số ±1–2 cm).",
    creditRef: sizeExpansionSource,
  };
}
