import Link from "next/link";
import {requirePageAccount} from "@/lib/server/account-pages";
import {pageCart} from "@/lib/server/cart";
import {orderContext} from "@/lib/server/checkout";
import {getDatabase} from "../../../database/client";
import {readOwnOrder} from "../../../database/checkout";
import {ownMomoPanel} from "../../../database/momo-transfer";
import {paymentPanel} from "../../../database/payments";
import {cartLabels} from "../../../database/cart-presentation";
import {CartManager} from "@/components/cart-manager";
import {CartPayment} from "@/components/cart-payment";
export const dynamic="force-dynamic";
export const metadata={title:"Giỏ hàng và thanh toán"};
export default async function CartPage({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
 await requirePageAccount();const query=await searchParams;
 if(query["thanh-toan"]!==undefined){
  try{
   const id=query["thanh-toan"];if(typeof id!=="string"||!/^[a-f0-9]{24}$/.test(id))throw Error("INVALID_ORDER");
   const db=await getDatabase(),ctx=await orderContext(),order=await readOwnOrder(db,ctx,id);
   const [labels,momo,payment]=await Promise.all([cartLabels(db,order.lines),ownMomoPanel(db,ctx,id),paymentPanel(db,ctx,id)]);
   return <section className="container catalogue-page cart-page"><CartPayment order={order} labels={labels} momo={momo} method={payment.method}/></section>;
  }catch{return <section className="container catalogue-page"><h1>Chưa thể mở thanh toán đơn hàng.</h1><p>Vui lòng dùng tài khoản đã đặt đơn và kiểm tra đơn hàng của bạn.</p><Link className="button button-secondary" href="/don-hang">Xem đơn của bạn</Link><Link className="button button-secondary" href="/gio-hang">Về giỏ hàng</Link></section>;}
 }
 const {cart,error,accountCart}=await pageCart(),labels=cart?await cartLabels(await getDatabase(),cart.lines):[];
 return <section className="container catalogue-page cart-page"><div className="catalogue-heading"><p className="eyebrow">MODEVA / GIỎ HÀNG</p><h1>Giỏ hàng của bạn</h1><p>Kiểm tra sản phẩm, chọn cách nhận và thanh toán đơn hàng.</p></div><CartManager initial={cart} labels={labels} initialError={error} accountCart={accountCart}/></section>;
}
