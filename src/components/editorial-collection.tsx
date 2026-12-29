import Link from "next/link";
import { getDatabase } from "../../database/client";
import { publicProduct } from "../../database/catalogue";
import { editorialProducts } from "@/lib/editorial-catalogue";
import { FashionImage } from "./fashion-image";
import { formatVnd } from "@/lib/money";

export async function EditorialCollection(){
  try{
    const db=await getDatabase();
    const products=await Promise.all(editorialProducts.map(p=>publicProduct(db,p.id)));
    return <section className="container collection" id="trang-phuc-trong-anh" aria-labelledby="editorial-products-title"><div className="section-heading"><div><p className="eyebrow">TỪ LOOKBOOK ĐẾN TỦ ĐỒ</p><h2 id="editorial-products-title">Trang phục trong ảnh</h2></div><Link href="/san-pham?q=lookbook">Xem bộ sưu tập</Link></div><div className="catalogue-grid">{products.map(p=>{
      const definition=editorialProducts.find(x=>x.id===p.id)!;
      const prices=p.skus.flatMap(s=>"priceVnd" in s?[s.priceVnd]:[]);
      if(!prices[0])throw Error("EDITORIAL_PRICE_REQUIRED");
      return <article key={p.id} className="product-card"><Link href={`/san-pham/${p.id}`}><div className="product-image"><FashionImage src={`/stitch/${definition.image}`} panel={0} alt={p.name} /></div><h3>{p.name}</h3><p>{formatVnd(prices[0])}</p><span>Xem màu và size</span></Link></article>;
    })}</div></section>;
  }catch{return <section className="container collection" id="trang-phuc-trong-anh"><h2>Trang phục trong ảnh</h2><p>Bộ sưu tập đang được cập nhật. Vui lòng thử lại sau.</p></section>;}
}
