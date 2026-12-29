import tryOnAtlases from "./try-on-atlases.json" with { type: "json" };
import neutralManifest from "../../public/media/neutral/manifest.json" with { type: "json" };
import { editorialProducts } from "./editorial-catalogue";
// Stable asset keys preserve existing catalogue records; presentation uses the selected brand release.
export const fashionAsset = "/media/everyday-collection.png";
export const fashionCredit = "MODEVA / OpenAI imagegen · Everyday collection";
export const fashionRights = "MODEVA-AI-TRIPTYCH-01";
export const publicAssets: Record<string, { src: string; panel: number }> = {
  "SIM-LINEN-01": { src: fashionAsset, panel: 1 },
  "SIM-COTTON-01": { src: fashionAsset, panel: 2 },
};
export const imageAtlases:Record<string,{columns:number;rows:number;cellAspect:number}>={...tryOnAtlases};
for(const key of ["shirts","tees","knitwear","outerwear","trousers","skirts","dresses","denim"]){
 const src=`/media/demo/${key}.png`;imageAtlases[src]={columns:4,rows:2,cellAspect:.75};
 for(let panel=0;panel<8;panel++)publicAssets[`DEMO-${key.toUpperCase()}-${panel+1}`]={src,panel};
}
export function atlasTile(src:string,panel:number){const atlas=imageAtlases[src];if(!atlas)return null;if(!Number.isInteger(panel)||panel<0||panel>=atlas.columns*atlas.rows)throw new Error("INVALID_ATLAS_TILE");return{...atlas,column:panel%atlas.columns,row:Math.floor(panel/atlas.columns)};}
for(const key of ["men-shirts","men-tees","men-trousers","men-jackets","men-active","women-blouses","women-dresses","women-skirts","women-trousers","women-layers","onesies-heroes","onesies-creatures"]){
 const src=`/media/collections/${key}.png`;imageAtlases[src]={columns:3,rows:3,cellAspect:1};
 for(let panel=0;panel<(key.startsWith("onesies-")?5:9);panel++)publicAssets[`COLL-${key.toUpperCase()}-${panel+1}`]={src,panel};
}
for(const p of editorialProducts){const src=`/stitch/${p.image}`;publicAssets[p.assetKey]={src,panel:0};imageAtlases[src]={columns:1,rows:1,cellAspect:p.image==="image_1.png"?1376/768:p.image==="image_7.png"?1200/896:p.image==="image_10.png"?1:896/1200};}
const neutralSources = new Map(neutralManifest.map(m=>[m.source,m.output]));
export function neutralSource(src:string){return neutralSources.get(src)??src;}
