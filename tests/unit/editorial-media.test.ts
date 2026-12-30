import fs from "node:fs";
import {createHash} from "node:crypto";
import {describe,it,expect} from "vitest";
import {neutralSource,atlasTile,publicAssets} from "../../src/lib/assets";
import {editorialProducts,editorialHref,retiredEditorialIds} from "../../src/lib/editorial-catalogue";
import {productImages} from "../../src/lib/product-media";
import neutral from "../../public/media/neutral/manifest.json";
describe("neutral studio presentation and editorial shopping",()=>{
  it("preserves source provenance, resolves each replacement and retains the same crop",()=>{
    expect(neutral).toHaveLength(61);
    for(const m of neutral){expect(createHash("sha256").update(fs.readFileSync(`public${m.source}`)).digest("hex")).toBe(m.sourceSha256);expect(createHash("sha256").update(fs.readFileSync(`public${m.output}`)).digest("hex")).toBe(m.sha256);expect(neutralSource(m.source)).toBe(m.output);expect(m.backgroundPixels).toBeGreaterThan(0);}
    expect(neutralSource("/payments/momo-owner.jpg")).toBe("/payments/momo-owner.jpg");
    expect(atlasTile("/media/collections/men-shirts.png",8)).toMatchObject({column:2,row:2});
  });
  it("binds all twelve images to thirteen distinct products without inventing colors",()=>{
    expect(new Set(editorialProducts.map(p=>p.id)).size).toBe(13);expect(new Set(editorialProducts.map(p=>p.image)).size).toBe(12);
    for(const p of editorialProducts){expect(fs.existsSync(`public/stitch/${p.image}`)).toBe(true);if(retiredEditorialIds.has(p.id))expect(editorialHref(p.image)).toBe("/san-pham");else expect(editorialHref(p.image)).toMatch(/^\/san-pham\/710[a-f0-9]{21}$/);const product={id:p.id,version:"1",name:p.name,slug:p.slug,categoryIds:[],sizeGuide:null,media:[{assetKey:p.assetKey,alt:p.name,credit:"MODEVA"}],skus:[{id:"sku",code:"SKU",sizeCode:"M",colorCode:p.color}]};expect(productImages(product,p.color)[0]).toMatchObject({...publicAssets[p.assetKey],colorCode:p.color});expect(productImages(product,"UNKNOWN")[0].colorCode).toBeNull();}
  });
});
