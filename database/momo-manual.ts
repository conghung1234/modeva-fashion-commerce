import {caseData,publicReview,readManualReview} from "./momo-ledger-view";
export {readManualReview} from "./momo-ledger-view";
export type {ManualMomoReview} from "./momo-ledger-view";
import { createHash } from "node:crypto";
import { Int32, Long, ObjectId, type ClientSession, type Db, type Document, type MongoClient } from "mongodb";
import { z } from "zod";
import { AccountError, requireCondition } from "./account-input";
import {resolveActor} from "./account-auth";
import { authorityAvailable,fence,hasActiveAdminGrant } from "./account-policy";
import { objectId } from "./account-service";
import { momoTransfer, momoMemo } from "../src/lib/momo-transfer";
import { momoLedgerName, momoLedgerValidator, momoLedgerIndexes, momoLedgerChecksum, verifyMomoLedger } from "./momo-ledger-schema";

export type MomoMode="sandbox"|"live";
const sha=(value:string)=>createHash("sha256").update(value).digest("hex");
const modeSchema=z.enum(["sandbox","live"]),money=z.string().regex(/^[1-9][0-9]{0,11}$/),text=z.string().trim().min(8).max(200);
const transactionRef=z.string().trim().regex(/^[A-Za-z0-9][A-Za-z0-9_-]{7,79}$/);
const receiptData=z.object({caseId:z.string(),transactionRef,statementRef:text,amountVnd:money,memo:z.string().max(200),receivedAt:z.iso.datetime(),evidenceText:z.string().trim().min(30).max(4000),attested:z.literal(true),walletHash:z.string()}).strict();
const authorityData=z.object({userId:z.string(),identityHash:z.string(),authVersion:z.string(),expiresAt:z.iso.datetime(),authorizationRef:text,scope:z.enum(["store","assigned"]),revoked:z.boolean()}).strict();
const commandData=z.object({digest:z.string(),action:z.string(),result:z.unknown()}).strict();
export const manualMomoInput=z.discriminatedUnion("action",[
  z.object({action:z.literal("prepare"),merchantOrderEvidence:z.string().trim().max(4000)}).strict(),
  z.object({action:z.literal("receipt"),transactionRef,statementRef:text,amountVnd:money,memo:z.string().min(1).max(200),receivedAt:z.iso.datetime(),evidenceText:z.string().trim().min(30).max(4000),attested:z.literal(true)}).strict(),
  z.object({action:z.literal("confirm"),receiptId:z.string().regex(/^[a-f0-9]{24}$/),reason:z.string().trim().min(8).max(500)}).strict(),
  z.object({action:z.literal("request_information"),reason:z.string().trim().min(8).max(500)}).strict()
]);
function record(kind:string,mode:MomoMode,key:string,payload:unknown,actorId:ObjectId|null=null,orderId:ObjectId|null=null,sourceHash:string|null=null){return{_id:new ObjectId(),schemaVersion:new Int32(1),kind,mode,key,version:Long.ONE,orderId,actorId,recordedAt:new Date(),sourceHash,payload:typeof payload==="string"?payload:JSON.stringify(payload)};}
const tx={readConcern:{level:"snapshot" as const},writeConcern:{w:"majority" as const}};
export function configuredMomoMode():MomoMode{return modeSchema.parse(process.env.MODEVA_MOMO_MODE??"sandbox");}
export async function installMomoLedger(db:Db){
  // Explicit maintenance command only. Never collMod/drop/adopt an existing collection.
  if((await db.listCollections({name:momoLedgerName}).toArray()).length){await verifyMomoLedger(db);return;}
  await db.createCollection(momoLedgerName,{validator:momoLedgerValidator,validationLevel:"strict",validationAction:"error"});
  await db.collection(momoLedgerName).createIndexes(momoLedgerIndexes);
  await db.collection(momoLedgerName).insertOne(record("schema","sandbox","schema:MOMO-MANUAL-1",momoLedgerChecksum));
}
const identity=(u:Document)=>sha(JSON.stringify([u._id.toHexString(),u.loginKey,u.personKey??null,u.identityEvidenceRef??null]));
export async function designateMomoReviewer(client:MongoClient,db:Db,input:{email:string;mode:MomoMode;expected:string;authorizationRef:string;expiresAt:string;expectedUserId?:string;scope?:"store"|"assigned"}){
  modeSchema.parse(input.mode);text.parse(input.authorizationRef);z.iso.datetime().parse(input.expiresAt);requireCondition(Date.parse(input.expiresAt)>Date.now()&&Date.parse(input.expiresAt)<=Date.now()+366*86400000,422,"VALIDATION_FAILED");requireCondition(await verifyMomoLedger(db),409,"MOMO_SETUP_REQUIRED");
  return client.withSession(s=>s.withTransaction(async()=>{await fence(db,s);const u=await db.collection("users").findOne({loginKey:input.email.trim().toLowerCase(),state:"active"},{session:s});requireCondition(u&&u.authHandle&&await authorityAvailable(db,s),409,"IDENTITY_REQUIRED");requireCondition(!input.expectedUserId||u._id.toHexString()===input.expectedUserId,409,"IDENTITY_CHANGED");requireCondition(input.mode!=="live"||input.expectedUserId===u._id.toHexString(),409,"IDENTITY_CONFIRMATION_REQUIRED");
    requireCondition(u.version.toString()===input.expected,412,"PRECONDITION_FAILED");const key=`authority:${input.mode}:${u._id}`;requireCondition(!await db.collection(momoLedgerName).findOne({key},{session:s}),409,"MOMO_AUTHORITY_EXISTS");
    const row=record("authority",input.mode,key,authorityData.parse({userId:u._id.toHexString(),identityHash:identity(u),authVersion:u.authVersion.toString(),expiresAt:input.expiresAt,authorizationRef:input.authorizationRef,scope:input.scope??"store",revoked:false}),null);await db.collection(momoLedgerName).insertOne(row,{session:s});return{id:row._id.toHexString(),userId:u._id.toHexString(),mode:input.mode};},tx));
}
async function financeActor(db:Db,ref:string|undefined,mode:MomoMode,s?:ClientSession){
  const a=await resolveActor(db,ref,s);requireCondition(await authorityAvailable(db,s),403,"MOMO_AUTHORITY_REQUIRED");
  if(hasActiveAdminGrant(a.user))return{actor:a.user,designation:{userId:a.user._id.toHexString(),identityHash:identity(a.user),authVersion:a.user.authVersion.toString(),expiresAt:new Date(Date.now()+86400000).toISOString(),authorizationRef:"SIM-FND-1:ADMIN",scope:"store" as const,revoked:false}};
  const grant=await db.collection(momoLedgerName).findOne({key:`authority:${mode}:${a.user._id}`,kind:"authority",mode},{session:s});const p=grant&&authorityData.parse(JSON.parse(grant.payload));requireCondition(p&&!p.revoked&&Date.parse(p.expiresAt)>Date.now()&&p.identityHash===identity(a.user)&&p.authVersion===a.user.authVersion.toString(),403,"MOMO_AUTHORITY_REQUIRED");return{actor:a.user,designation:p};
}
async function scope(db:Db,ref:string|undefined,id:string,mode:MomoMode,s?:ClientSession){
  const {actor,designation}=await financeActor(db,ref,mode,s),order=await db.collection("orders").findOne({_id:objectId(id),sourceRef:"SIM-P09-07:order",...(designation.scope==="assigned"?{assignedTo:actor._id}:{})},{session:s});requireCondition(order,404,"NOT_FOUND");const request=await db.collection("purchaseRequests").findOne({_id:order.requestId,orderId:order._id,sourceRef:"SIM-P09-07:web-intent"},{session:s});requireCondition(request,404,"NOT_FOUND");return{actor,order};
}
export async function hasMomoAuthority(db:Db,ref:string|undefined,mode=configuredMomoMode()){if(!await verifyMomoLedger(db))return false;try{await financeActor(db,ref,mode);return true;}catch(e){if(e instanceof AccountError&&[401,403].includes(e.status))return false;throw e;}}
export async function listMomoQueue(db:Db,ref:string|undefined,mode=configuredMomoMode()){
 requireCondition(await verifyMomoLedger(db),409,"MOMO_SETUP_REQUIRED");const {actor,designation}=await financeActor(db,ref,mode);const reports=await db.collection("operations").find({sourceRef:"SIM-P06:momo-customer-report",kind:"reconcile"}).sort({_id:-1}).limit(100).toArray();const items=[];
 for(const r of reports){const order=await db.collection("orders").findOne({_id:r.orderId,sourceRef:"SIM-P09-07:order",...(designation.scope==="assigned"?{assignedTo:actor._id}:{})},{projection:{orderCode:1,version:1,state:1}});if(order)items.push({orderId:order._id.toHexString(),orderCode:order.orderCode,state:order.state,review:await readManualReview(db,order._id.toHexString(),mode)});}return{mode,items};
}
export async function readMomoCommand(db:Db,ref:string|undefined,id:string,key:string,mode=configuredMomoMode()){
  requireCondition(/^[A-Za-z0-9_-]{8,100}$/.test(key),400,"BAD_REQUEST");requireCondition(await verifyMomoLedger(db),409,"MOMO_SETUP_REQUIRED");await scope(db,ref,id,mode);const row=await db.collection(momoLedgerName).findOne({key:`command:${mode}:${id}:${key}`,kind:"command",mode,orderId:objectId(id)});requireCondition(row,404,"NOT_FOUND");return commandData.parse(JSON.parse(row.payload)).result;
}
export async function manualMomoWorkspace(db:Db,ref:string|undefined,id:string,mode=configuredMomoMode()){
  if(!await verifyMomoLedger(db))return{enabled:false,review:null,receipts:[]};
  let order:Document;try{order=(await scope(db,ref,id,mode)).order;}catch(e){if(e instanceof AccountError&&e.status===403)return{enabled:false,review:null,receipts:[]};throw e;}
  const review=await readManualReview(db,id,mode);const receipts=await db.collection(momoLedgerName).find({kind:"receipt",orderId:objectId(id),mode}).sort({_id:-1}).limit(20).toArray();
  return{enabled:true,order:{id:order!._id.toHexString(),version:order!.version.toString(),code:order!.orderCode},mode,review,receipts:receipts.map(r=>({id:r._id.toHexString(),...receiptData.parse(JSON.parse(r.payload))}))};
}
export async function writeManualMomo(client:MongoClient,db:Db,ref:string|undefined,orderId:string,expected:string|null,key:string,body:unknown,mode=configuredMomoMode()){
  modeSchema.parse(mode);requireCondition(/^[A-Za-z0-9_-]{8,100}$/.test(key),400,"BAD_REQUEST");const parsed=manualMomoInput.safeParse(body);requireCondition(parsed.success,422,"VALIDATION_FAILED");const input=parsed.data;requireCondition(await verifyMomoLedger(db),409,"MOMO_SETUP_REQUIRED");
  return client.withSession(s=>s.withTransaction(async()=>{await fence(db,s);const {actor,order}=await scope(db,ref,orderId,mode,s);const col=db.collection(momoLedgerName),commandKey=`command:${mode}:${orderId}:${key}`,digest=sha(JSON.stringify(input)),old=await col.findOne({key:commandKey},{session:s});
    if(old){const saved=commandData.parse(JSON.parse(old.payload));requireCondition(saved.digest===digest,409,"IDEMPOTENCY_CONFLICT");return saved.result;}
    const row=await col.findOne({key:`case:${mode}:${orderId}`,kind:"case",mode},{session:s});const revision=order.revisions.find((v:Document)=>v.revision.equals(order.currentRevision));requireCondition(revision,409,"COVERAGE_REQUIRED");let result:unknown;
    if(input.action==="prepare"){
      requireCondition(!row,409,"MOMO_CASE_EXISTS");requireCondition(expected,428,"PRECONDITION_REQUIRED");requireCondition(expected===order.version.toString(),412,"PRECONDITION_FAILED");
      const claim=await db.collection("operations").findOne({sourceRef:"SIM-P06:momo-customer-report",orderId:order._id,kind:"reconcile",state:"needs_review"},{session:s});requireCondition(claim,409,"MOMO_CLAIM_REQUIRED");
      requireCondition(order.state==="Pending"&&BigInt(revision.pricing.payableVnd.toString())>0n&&revision.pricing.consentRef,409,"MOMO_ORDER_CHANGED");
      requireCondition(!await db.collection("operations").findOne({orderId:order._id,$or:[{kind:"capture"},{kind:"cancel_order"}]},{session:s}),409,"MOMO_ORDER_CHANGED");
      const original=JSON.parse(claim.inputSnapshot);requireCondition(original.action==="momo-customer-report"&&original.version===1&&original.orderRevision===order.currentRevision.toString()&&original.amountVnd===revision.pricing.payableVnd.toString(),409,"MOMO_CLAIM_CHANGED");requireCondition(mode!=="live"||input.merchantOrderEvidence.length>=30,422,"MOMO_MERCHANT_EVIDENCE_REQUIRED");
      const p=caseData.parse({status:"pending",revision:order.currentRevision.toString(),orderVersion:order.version.toString(),consentRef:revision.pricing.consentRef,amountVnd:revision.pricing.payableVnd.toString(),memo:momoMemo(order.orderCode),orderCode:order.orderCode,claimId:claim._id.toHexString(),merchantOrderEvidence:input.merchantOrderEvidence,walletHash:momoTransfer.sha256,receiptId:null,reason:"",confirmedBy:null});
      const created=record("case",mode,`case:${mode}:${orderId}`,p,actor._id,order._id);await col.insertOne(created,{session:s});result=publicReview(created);
    }else{
      requireCondition(row,404,"NOT_FOUND");requireCondition(expected,428,"PRECONDITION_REQUIRED");requireCondition(expected===row.version.toString(),412,"PRECONDITION_FAILED");const p=caseData.parse(JSON.parse(row.payload));
      requireCondition(p.status!=="confirmed",409,"MOMO_ALREADY_CONFIRMED");requireCondition(order.state==="Pending"&&order.currentRevision.toString()===p.revision&&revision.pricing.consentRef===p.consentRef&&revision.pricing.payableVnd.toString()===p.amountVnd,409,"MOMO_ORDER_CHANGED");
      requireCondition(!await db.collection("operations").findOne({orderId:order._id,$or:[{kind:"capture"},{kind:"cancel_order"}]},{session:s}),409,"MOMO_ORDER_CHANGED");
      if(input.action==="receipt"){
        requireCondition(Date.parse(input.receivedAt)<=Date.now()&&Date.parse(input.receivedAt)>=Math.floor(order.recordedAt.getTime()/1000)*1000,422,"MOMO_SOURCE_TIME_CONFLICT");
        requireCondition(input.amountVnd===p.amountVnd&&input.memo===p.memo,409,"MOMO_RECEIPT_MISMATCH");
        const {action:_,...receipt}=input;void _;const data=receiptData.parse({...receipt,caseId:row._id.toHexString(),walletHash:p.walletHash});
        const saved=record("receipt",mode,`receipt:${mode}:${p.walletHash}:${input.transactionRef.toUpperCase()}`,data,actor._id,order._id,sha(input.evidenceText));await col.insertOne(saved,{session:s});result={receiptId:saved._id.toHexString(),review:publicReview(row)};
      }else{
        if(input.action==="confirm"){
          const receipt=await col.findOne({_id:objectId(input.receiptId),kind:"receipt",mode,orderId:order._id},{session:s});requireCondition(receipt,409,"MOMO_RECEIPT_REQUIRED");const proof=receiptData.parse(JSON.parse(receipt.payload));
          requireCondition(proof.caseId===row._id.toHexString()&&proof.walletHash===p.walletHash&&proof.amountVnd===p.amountVnd&&proof.memo===p.memo,409,"MOMO_RECEIPT_MISMATCH");p.status="confirmed";p.receiptId=input.receiptId;p.confirmedBy=actor._id.toHexString();
        }else p.status="needs_information";
        p.reason=input.reason;await col.updateOne({_id:row._id,version:row.version},{$set:{payload:JSON.stringify(p)},$inc:{version:Long.ONE}},{session:s});result=publicReview({...row,payload:JSON.stringify(p),version:row.version.add(Long.ONE)});
      }
    }
    // Command is also the immutable audit event: actor/time/input digest and original result commit together.
    await col.insertOne(record("command",mode,commandKey,{digest,action:input.action,result},actor._id,order._id),{session:s});return result;
  },tx));
}

export async function revokeMomoReviewer(client:MongoClient,db:Db,id:string,expected:string,authorizationRef:string){text.parse(authorizationRef);requireCondition(await verifyMomoLedger(db),409,"MOMO_SETUP_REQUIRED");return client.withSession(s=>s.withTransaction(async()=>{await fence(db,s);const col=db.collection(momoLedgerName),row=await col.findOne({_id:objectId(id),kind:"authority"},{session:s});requireCondition(row,404,"NOT_FOUND");requireCondition(row.version.toString()===expected,412,"PRECONDITION_FAILED");const p=authorityData.parse(JSON.parse(row.payload));p.revoked=true;await col.updateOne({_id:row._id,version:row.version},{$set:{payload:JSON.stringify(p)},$inc:{version:Long.ONE}},{session:s});await col.insertOne(record("command",row.mode,`revocation:${row._id}:${row.version}`,{action:"revoke",authorizationRef,authorityId:id},null),{session:s});return{revoked:true};},tx));}
