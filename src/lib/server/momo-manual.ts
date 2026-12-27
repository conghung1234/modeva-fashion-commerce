import "server-only";
import { AccountError,requireCondition } from "../../../database/account-input";
import { authConfiguration } from "../../../database/account-auth";
import { getDatabase,getDatabaseClient } from "../../../database/client";
import { manualMomoWorkspace,writeManualMomo,readMomoCommand,configuredMomoMode } from "../../../database/momo-manual";
import { orderContext } from "./checkout";
import { jsonBody } from "./accounts";
export function handlesManualMomo(path:string){return /^ops\/orders\/[^/]+\/momo-review(?:\/|$)/.test(path);}
export async function manualMomoRoute(request:Request,segments:string[]){
 const headers={"Cache-Control":"no-store","X-Request-Id":crypto.randomUUID()};
 try{
  const match=/^ops\/orders\/([a-f0-9]{24})\/momo-review$/.exec(segments.join("/"));requireCondition(match&&["GET","POST"].includes(request.method),404,"NOT_FOUND");
  const params=new URL(request.url).searchParams;requireCondition(!params.size||request.method==="GET"&&params.size===1&&params.getAll("intent").length===1,400,"BAD_REQUEST");
  const ctx=await orderContext();requireCondition(ctx.sessionRef,401,"UNAUTHENTICATED");
  if(request.method==="GET"){if(params.has("intent"))return Response.json({data:await readMomoCommand(await getDatabase(),ctx.sessionRef,match[1],params.get("intent")!)},{headers});const data=await manualMomoWorkspace(await getDatabase(),ctx.sessionRef,match[1]);requireCondition(data.enabled,403,"MOMO_AUTHORITY_REQUIRED");return Response.json({data},{headers});}
  const config=authConfiguration();requireCondition(request.headers.get("origin")===config.origin&&request.headers.get("x-modeva-intent")==="web"&&request.headers.get("sec-fetch-site")!=="cross-site",403,"ORIGIN_REJECTED");
  requireCondition(request.headers.get("x-modeva-momo-mode")===configuredMomoMode(),409,"MOMO_MODE_CHANGED");
  const etag=request.headers.get("if-match");requireCondition(etag===null||/^"v[1-9][0-9]{0,17}"$/.test(etag),400,"BAD_REQUEST");
  const data=await writeManualMomo(await getDatabaseClient(),await getDatabase(),ctx.sessionRef,match[1],etag?.slice(2,-1)??null,request.headers.get("idempotency-key")??"",await jsonBody(request,false));return Response.json({data},{headers});
 }catch(e){const duplicate=typeof e==="object"&&e!==null&&"code"in e&&e.code===11000;const error=e instanceof AccountError?e:new AccountError(duplicate?409:503,duplicate?"MOMO_SOURCE_ALREADY_USED":"UNAVAILABLE");return Response.json({error:{code:error.code,message:error.status>=500?"Chưa rõ kết quả đối soát. Giữ nguyên nội dung và mã thao tác để kiểm tra lại; không xác nhận hoặc chuyển tiền lần mới.":"Chưa thực hiện được đối soát. Kiểm tra quyền, phiên bản hồ sơ và chứng từ nhận tiền."}},{status:error.status,headers});}
}
