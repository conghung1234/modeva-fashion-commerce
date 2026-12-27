import Link from "next/link";
import {getDatabase} from "../../../../../database/client";
import {manualMomoWorkspace} from "../../../../../database/momo-manual";
import {authConfiguration,opaqueBucket} from "../../../../../database/account-auth";
import {AccountError} from "../../../../../database/account-input";
import {requirePageAccount} from "@/lib/server/account-pages";
import {sessionEnvelope} from "@/lib/server/accounts";
import {AccountShell,AccessDenied} from "@/components/account-shell";
import {ManualMomoWorkspace} from "@/components/momo-manual";
export const dynamic="force-dynamic";
export const metadata={title:"Hồ sơ đối soát MoMo"};
export default async function Page({params}:{params:Promise<{orderId:string}>}){
 const {actor,account}=await requirePageAccount();
 try{
  const {orderId}=await params,panel=await manualMomoWorkspace(await getDatabase(),(await sessionEnvelope()).sessionRef,orderId);
  if(!panel.enabled||!panel.order)return <AccessDenied/>;
  return <AccountShell active="/van-hanh/momo" email={account.displayLogin}><Link className="back-link" href="/van-hanh/momo">Về danh sách đối soát</Link><h1>Đối soát {panel.order.code}</h1><ManualMomoWorkspace orderId={orderId} orderVersion={panel.order.version} initial={panel} binding={opaqueBucket("momo-browser",`${account.id}:${actor.user.authVersion}:${panel.mode}`,authConfiguration().secret)}/></AccountShell>;
 }catch(e){if(e instanceof AccountError&&[400,403,404].includes(e.status))return <AccessDenied/>;throw e;}
}
