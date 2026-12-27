import {type Db} from "mongodb";
import {AccountError} from "./account-input";
import {objectId} from "./account-service";
import {publicProduct} from "./catalogue";
import {publicAssets} from "../src/lib/assets";
import type {Product,Sku} from "../src/lib/catalogue-ui";
export type CartLabel={skuId:string;code:string;name:string;size:string;color:string;productId:string|null;unitPriceVnd:string|null;image:{src:string;panel:number;alt:string}|null};
// Presentation only; pricing and reservations still come from the transactional quote.
export async function cartLabels(db:Db,lines:{skuId:string}[]):Promise<CartLabel[]>{
 const cache=new Map<string,ReturnType<typeof publicProduct>>();
 return Promise.all(lines.map(async l=>{
  const fallback:CartLabel={skuId:l.skuId,code:"",name:"Sản phẩm không còn được bán",size:"",color:"",productId:null,unitPriceVnd:null,image:null};
  const sku=await db.collection("skus").findOne({_id:objectId(l.skuId),state:"active"});if(!sku)return fallback;
  const id=sku.productId.toHexString();if(!cache.has(id))cache.set(id,publicProduct(db,id));
  try{const p=await cache.get(id)! as Product;const visible=(p.skus as Sku[]).find(s=>s.id===l.skuId);if(!visible?.priceVnd)return fallback;const media=p.media?.[0],asset=media&&publicAssets[media.assetKey];
   return{skuId:l.skuId,code:visible.code,name:p.name,size:visible.sizeCode,color:visible.colorCode,productId:id,unitPriceVnd:visible.priceVnd,image:media&&asset?{...asset,alt:media.alt}:null};
  }catch(e){if(e instanceof AccountError&&[400,404].includes(e.status))return fallback;throw e;}
 }));
}
