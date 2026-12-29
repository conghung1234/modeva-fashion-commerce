import { Long, ObjectId, type Db, type Document, type MongoClient } from "mongodb";
import { editorialProducts, editorialSource, editorialCredit, editorialRights } from "../src/lib/editorial-catalogue";
import { record, fence, audit, authorityAvailable } from "./account-policy";
import { requireCondition } from "./account-input";
import { appendEffect } from "./stock";

/** Narrow, owner-authorized additive import. No reset, upsert or HTTP entry point. */
export async function importEditorial(client:MongoClient, db:Db, expectedDatabase:string) {
  requireCondition(db.databaseName===expectedDatabase,409,"IMPORT_TARGET_CHANGED");
  return client.withSession(s=>s.withTransaction(async()=>{
    await fence(db,s);requireCondition(await authorityAvailable(db,s),409,"AUTHORITY_REQUIRED");
    const reference="SIM-EDITORIAL-20261229", scope="system:owner-approved-editorial-import";
    const previous=await db.collection("operations").findOne({sourceRef:editorialSource,scopeKey:scope,intentKey:reference},{session:s});
    if(previous){
      requireCondition(await db.collection("products").countDocuments({sourceRef:editorialSource},{session:s})===editorialProducts.length,409,"IMPORT_COVERAGE_CHANGED");
      requireCondition(await db.collection("skus").countDocuments({sourceRef:editorialSource},{session:s})===editorialProducts.length*2,409,"IMPORT_COVERAGE_CHANGED");
      return {result:"AlreadyApplied",products:editorialProducts.length,skus:editorialProducts.length*2};
    }
    const men=await db.collection("categories").findOne({slug:"thoi-trang-nam",state:"published"},{session:s});
    const women=await db.collection("categories").findOne({slug:"thoi-trang-nu",state:"published"},{session:s});
    requireCondition(men&&women,409,"IMPORT_CATEGORIES_REQUIRED");
    const products:Document[]=[],skus:Document[]=[],balances:Document[]=[];
    const opId=new ObjectId(),docId=new ObjectId();
    for(const [i,p] of editorialProducts.entries()){
      const id=new ObjectId(p.id);
      requireCondition(!await db.collection("products").findOne({$or:[{_id:id},{slug:p.slug}]},{session:s}),409,"IMPORT_IDENTITY_CONFLICT");
      products.push({...record(editorialSource,null,id),name:p.name,slug:p.slug,categoryIds:[p.audience==="men"?men!._id:women!._id],description:`${p.detail} Chỉ gồm trang phục được mô tả; giày, túi và trang sức dùng để phối ảnh. Bộ sưu tập lookbook. Ảnh AI từ giao diện MODEVA. Giá và tồn kho mô phỏng để thử mua sắm; chưa mở bán. Size M/L chưa có bảng đo riêng.`,state:"published",media:[{assetKey:p.assetKey,path:`/stitch/${p.image}`,alt:p.name+" — ảnh AI minh họa",credit:editorialCredit,rightsRef:editorialRights,state:"published"}],sizeGuide:null});
      for(const [j,size] of p.sizes.entries()){
        const skuId=new ObjectId(`720000000000000000${(i*2+j+1).toString(16).padStart(6,"0")}`);
        requireCondition(!await db.collection("skus").findOne({_id:skuId},{session:s})&&!await db.collection("inventory").findOne({skuId},{session:s})&&!await db.collection("stockMovements").findOne({skuId},{session:s}),409,"IMPORT_IDENTITY_CONFLICT");
        skus.push({...record(editorialSource,null,skuId),productId:id,code:`LOOKBOOK-${i+1}-${p.color}-${size}`,sizeCode:size,colorCode:p.color,currentPriceVnd:Long.fromNumber(p.price),state:"active"});
        balances.push({...record(editorialSource),skuId,q:0,r:0,h:0,incoming:null,coverage:"known",lastOperationId:opId});
      }
    }
    await db.collection("products").insertMany(products,{session:s});await db.collection("skus").insertMany(skus,{session:s});await db.collection("inventory").insertMany(balances,{session:s});
    // Newly-created SKU identities have no prior physical or commercial history.
    for(const b of balances)await db.collection("stockMovements").insertOne({...record(editorialSource),skuId:b.skuId,operationId:opId,effectKey:"opening_zero",kind:"receipt",deltaQ:0,deltaR:0,deltaH:0,balanceVersionBefore:Long.ZERO,balanceVersionAfter:Long.ONE,reservationId:null,qBefore:0,rBefore:0,hBefore:0,qAfter:0,rAfter:0,hAfter:0,documentId:null,documentLineId:null,correctsId:null},{session:s});
    const lines=skus.map(sku=>({lineId:sku._id.toHexString(),skuId:sku._id,expectedQty:10,receivedQty:10,goodQty:10,quarantineQty:0,countedQty:null,qAtCount:null,comparisonVersion:null,deltaQ:null,inspectionRef:"SIM-ONLY-OWNER-APPROVED",returnLineId:null}));
    const doc={...record(editorialSource,null,docId),kind:"receipt",reference,sourceReceiptKey:reference,supplierEvidenceRef:editorialSource,physicalReceiptRef:`SIM-ONLY:${reference}`,returnCaseId:null,countDocumentId:null,approval:null,state:"applied",appliedOperationId:opId,lines};
    await db.collection("stockDocuments").insertOne(doc,{session:s});
    await db.collection("operations").insertOne({...record(editorialSource,null,opId),scopeKey:scope,kind:"stock_apply",intentKey:reference,inputSnapshot:JSON.stringify({action:"editorial_import",products:editorialProducts.map(p=>p.id),quantityPerVariant:10}),orderId:null,returnCaseId:null,state:"succeeded",assignedTo:null,nextAction:"Owner-approved simulated catalogue and stock only.",approval:null,evidenceRefs:[editorialSource],handoffAssessment:"not_applicable",stopResult:"not_applicable",reconcileLines:[],resultRef:`stockDocument:${docId}`},{session:s});
    for(let i=0;i<lines.length;i++)await appendEffect(db,s,null,opId,doc,lines[i],balances[i],10,0,"receive");
    await audit(db,"catalogue.owner_approved_editorial_import","stockDocument",docId.toHexString(),null,s,opId,"applied",{reason:editorialSource,changes:[{fieldPath:"additive_import",beforeText:null,afterText:JSON.stringify({products:products.length,skus:skus.length,quantityPerVariant:10})}]});
    return{result:"Applied",products:products.length,skus:skus.length,quantityPerVariant:10};
  },{readConcern:{level:"snapshot"},writeConcern:{w:"majority"}}));
}
