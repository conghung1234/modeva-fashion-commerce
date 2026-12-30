import { sessionEnvelope } from "@/lib/server/accounts";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDatabase } from "../../../../database/client";
import { publicProduct } from "../../../../database/catalogue";
import { AccountError } from "../../../../database/account-input";
import { ProductDetail } from "@/components/product-detail";
import type { Product, Sku } from "@/lib/catalogue-ui";
export const dynamic = "force-dynamic";
export default async function DetailPage({ params, searchParams }: { params: Promise<{ productId: string }>; searchParams: Promise<Record<string,string|string[]|undefined>> }) {
  const signedIn = await sessionEnvelope().then(s => Boolean(s.sessionRef)).catch(() => false);
  let p: Product;
  try { p = await publicProduct(await getDatabase(), (await params).productId) as Product; }
  catch (e) { if (e instanceof AccountError && [400, 404].includes(e.status)) notFound(); throw e; }
  const query=await searchParams;
  const selected=typeof query.sku === "string" && (p.skus as Sku[]).some(s=>s.id===query.sku) ? query.sku : "";
  const qty=typeof query.qty === "string" && /^[1-9][0-9]?$/.test(query.qty) ? Number(query.qty) : 1;
  return <section className="container catalogue-page"><Link className="back-link" href="/san-pham">← Tất cả sản phẩm</Link><ProductDetail key={p.id} product={p} initialSku={selected} initialQuantity={qty} signedIn={signedIn} /></section>;
}
