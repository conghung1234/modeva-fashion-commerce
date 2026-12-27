import Link from "next/link";
import {getDatabase} from "../../../../database/client";
import {hasMomoAuthority,listMomoQueue} from "../../../../database/momo-manual";
import {requirePageAccount} from "@/lib/server/account-pages";
import {sessionEnvelope} from "@/lib/server/accounts";
import {AccountShell,AccessDenied} from "@/components/account-shell";
export const dynamic="force-dynamic";
export const metadata={title:"Đối soát MoMo"};
export default async function Page(){
 const {account}=await requirePageAccount(),db=await getDatabase(),ref=(await sessionEnvelope()).sessionRef;
 if(!await hasMomoAuthority(db,ref))return <AccessDenied/>;
 const queue=await listMomoQueue(db,ref);
 return <AccountShell active="/van-hanh/momo" email={account.displayLogin}><div className="page-heading"><h1>Đối soát MoMo</h1><p>Đối chiếu thông báo chuyển khoản với chứng từ nhận tiền của cửa hàng.</p></div>{queue.mode==="sandbox"&&<p className="notice">Đối soát thử nghiệm; không phải biên nhận tiền thật.</p>}<div className="panel"><p>Hiển thị tối đa 100 thông báo gần nhất trong phạm vi được giao.</p>{queue.items.length?queue.items.map(item=><article key={item.orderId}><h2><Link href={`/van-hanh/momo/${item.orderId}`}>{item.orderCode}</Link></h2><p>{item.review?.status==="confirmed"?"Đã xác nhận khoản nhận":item.review?.status==="needs_information"?"Cần bổ sung thông tin":"Chờ đối chiếu"}</p></article>):<p>Chưa có thông báo chuyển khoản trong phạm vi hiện tại.</p>}</div></AccountShell>;
}
