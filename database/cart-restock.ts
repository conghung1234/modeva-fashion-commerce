import {ObjectId,type Db,type MongoClient,type Document} from "mongodb";
import {z} from "zod";
import {requireCondition} from "./account-input";
import {fence,record,audit,authorityAvailable} from "./account-policy";
import {appendEffect} from "./stock";
export const cartRestockProducts=[
 {id:"510000000000000000000062",name:"Bộ liền thân Gấu Trúc"},
 {id:"510000000000000000000063",name:"Bộ liền thân Cánh Cụt"},
 {id:"510000000000000000000064",name:"Bộ liền thân Robot Tương Lai"}
] as const;
export const cartRestockInput=z.object({action:z.literal("simulated_cart_restock"),ownerUserId:z.string().regex(/^[a-f0-9]{24}$/),ownerEmail:z.email(),expectedAuthVersion:z.string().regex(/^[1-9][0-9]*$/),quantityPerVariant:z.literal(10),authorizationRef:z.string().min(8).max(200)}).strict();
const source="SIM-CART-20261227:owner-restock",reference="SIM-CART-20261227-THREE-PRODUCTS",scope="system:owner-approved-simulated-cart-restock";
// Narrow operator import, never an HTTP capability or a staff impersonation.
// The owner explicitly approved +10 simulated units per active variant of these three products.
export async function importCartRestock(client:MongoClient,db:Db,body:unknown){
 const parsed=cartRestockInput.safeParse(body);requireCondition(parsed.success,422,"VALIDATION_FAILED");const input=parsed.data;
 return client.withSession(s=>s.withTransaction(async()=>{
  await fence(db,s);const owner=await db.collection("users").findOne({_id:new ObjectId(input.ownerUserId),loginKey:input.ownerEmail.trim().toLowerCase(),state:"active"},{session:s});
  requireCondition(owner&&owner.authHandle&&owner.authVersion.toString()===input.expectedAuthVersion&&await authorityAvailable(db,s),403,"OWNER_IDENTITY_CHANGED");
  const old=await db.collection("operations").findOne({sourceRef:source,kind:"stock_apply",scopeKey:scope,intentKey:reference},{session:s});
  if(old){requireCondition(old.inputSnapshot===JSON.stringify(input),409,"IDEMPOTENCY_CONFLICT");const receipt=await db.collection("stockDocuments").findOne({reference,appliedOperationId:old._id,state:"applied"},{session:s});requireCondition(receipt,409,"COVERAGE_REQUIRED");return{result:"AlreadyApplied",operationId:old._id.toHexString(),variants:receipt.lines.length,quantityPerVariant:10,evidenceType:"simulated"};}
  const skus:Document[]=[],balances:Document[]=[];
  for(const product of cartRestockProducts){
   const p=await db.collection("products").findOne({_id:new ObjectId(product.id),name:product.name,state:"published",evidenceType:"simulated"},{session:s});requireCondition(p,409,"CATALOGUE_CHANGED");
   const rows=await db.collection("skus").find({productId:p._id,state:"active",evidenceType:"simulated"},{session:s}).sort({_id:1}).toArray();requireCondition(rows.length===4,409,"CATALOGUE_CHANGED");
   for(const sku of rows){const b=await db.collection("inventory").findOne({skuId:sku._id,coverage:"known",evidenceType:"simulated"},{session:s});requireCondition(b&&Number.isInteger(b.q)&&Number.isInteger(b.r)&&b.q>=b.r,409,"COVERAGE_REQUIRED");
    const [totals]=await db.collection("stockMovements").aggregate([{$match:{skuId:sku._id}},{$group:{_id:null,q:{$sum:"$deltaQ"},r:{$sum:"$deltaR"},h:{$sum:"$deltaH"}}}],{session:s}).toArray();requireCondition(totals&&totals.q===b.q&&totals.r===b.r&&totals.h===b.h,409,"COVERAGE_REQUIRED");skus.push(sku);balances.push(b);}
  }
  const opId=new ObjectId(),docId=new ObjectId(),lines=skus.map(sku=>({lineId:sku._id.toHexString(),skuId:sku._id,expectedQty:10,receivedQty:10,goodQty:10,quarantineQty:0,countedQty:null,qAtCount:null,comparisonVersion:null,deltaQ:null,inspectionRef:"SIM-ONLY-OWNER-APPROVED",returnLineId:null}));
  const doc={...record(source,null,docId),kind:"receipt",reference,sourceReceiptKey:reference,supplierEvidenceRef:input.authorizationRef,physicalReceiptRef:`SIM-ONLY:${reference}`,returnCaseId:null,countDocumentId:null,approval:null,state:"applied",appliedOperationId:opId,lines};
  await db.collection("stockDocuments").insertOne(doc,{session:s});
  await db.collection("operations").insertOne({...record(source,null,opId),scopeKey:scope,kind:"stock_apply",intentKey:reference,inputSnapshot:JSON.stringify(input),orderId:null,returnCaseId:null,state:"succeeded",assignedTo:null,nextAction:"Owner-approved simulated stock receipt only; no real goods or money claim.",approval:null,evidenceRefs:[input.authorizationRef,`owner:${owner._id}`],handoffAssessment:"not_applicable",stopResult:"not_applicable",reconcileLines:[],resultRef:`stockDocument:${docId}`},{session:s});
  for(let i=0;i<lines.length;i++)await appendEffect(db,s,null,opId,doc,lines[i],balances[i],10,0,"receive");
  await audit(db,"stock.owner_approved_simulated_restock","stockDocument",docId.toHexString(),null,s,opId,"applied",{reason:input.authorizationRef,changes:[{fieldPath:"simulated_receipt",beforeText:null,afterText:JSON.stringify({approvedBy:owner._id.toHexString(),variants:lines.length,addedPerVariant:10,realGoodsClaimed:false})}]});
  return{result:"Applied",operationId:opId.toHexString(),variants:lines.length,quantityPerVariant:10,evidenceType:"simulated"};
 },{readConcern:{level:"snapshot"},writeConcern:{w:"majority"}}));
}
