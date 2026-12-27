import {randomBytes} from "node:crypto";
import {ObjectId,type Db,type MongoClient} from "mongodb";
import {beforeAll,afterAll,describe,it,expect} from "vitest";
import {createDatabaseClient} from "../../database/client";
import {assertLocalDemoSetup,loadLocalEnvironment} from "../../database/environment";
import {seedDatabase} from "../../database/seeding";
import {bootstrapAccounts,demoIdentities} from "../../database/account-bootstrap";
import {startSession} from "../../database/account-auth";
import {showcaseFixtures} from "../../database/showcase-fixtures";
import {initializeZeroStock} from "../../database/stock";
import {cartRestockProducts,importCartRestock} from "../../database/cart-restock";
import {bootstrapCommerce} from "../../database/commerce-bootstrap";
import {bootstrapCheckout} from "../../database/checkout-policy";
import {writeCart,type CartView,type QuoteView} from "../../database/cart";
import {submitCheckout} from "../../database/checkout";
describe("owner approved narrow simulated restock",()=>{
 const name=`modeva_test_${randomBytes(8).toString("hex")}`,secret=randomBytes(48).toString("hex"),password=randomBytes(24).toString("hex")+"A";let client:MongoClient,db:Db,owned=false,ids:ObjectId[]=[],input:Record<string,unknown>;
 beforeAll(async()=>{loadLocalEnvironment();const env=assertLocalDemoSetup({...process.env,MONGODB_DB:name});client=createDatabaseClient(env.uri);await client.connect();db=client.db(name);expect(await db.listCollections().toArray()).toHaveLength(0);owned=true;await seedDatabase(client,db);await bootstrapAccounts(client,db,demoIdentities.map(d=>({email:d.email,password})));
  const groups=showcaseFixtures(),products=groups.find(g=>g.collection==="products")!.documents.filter(p=>cartRestockProducts.some(x=>x.id===p._id.toHexString())),skus=groups.find(g=>g.collection==="skus")!.documents.filter(s=>products.some(p=>p._id.equals(s.productId)));expect(products).toHaveLength(3);expect(skus).toHaveLength(12);await db.collection("products").insertMany(products);await db.collection("skus").insertMany(skus);ids=skus.map(s=>s._id);for(const id of ids)await initializeZeroStock(client,db,id.toHexString(),"SIM-TEST-CART-RESTOCK-OPENING");
  const u=(await db.collection("users").findOne({loginKey:"customer@modeva.test"}))!;input={action:"simulated_cart_restock",ownerUserId:u._id.toHexString(),ownerEmail:u.loginKey,expectedAuthVersion:u.authVersion.toString(),quantityPerVariant:10,authorizationRef:"SIM-TEST-ONLY explicit owner approved ten units per variant"};
 });
 afterAll(async()=>{try{if(owned&&/^modeva_test_[a-f0-9]{16}$/.test(name))await db.dropDatabase();}finally{await client?.close();}});
 const balances=()=>db.collection("inventory").find({skuId:{$in:ids}}).sort({_id:1}).toArray();
 it("rejects a different quantity, owner or unknown balance before writing any receipt",async()=>{
  await expect(importCartRestock(client,db,{...input,quantityPerVariant:11})).rejects.toMatchObject({status:422});await expect(importCartRestock(client,db,{...input,ownerUserId:new ObjectId().toHexString()})).rejects.toMatchObject({status:403});
  await db.collection("inventory").updateOne({skuId:ids[11]},{$set:{coverage:"unknown"}});try{await expect(importCartRestock(client,db,input)).rejects.toMatchObject({code:"COVERAGE_REQUIRED"});expect((await balances()).every(b=>b.q===0&&b.r===0)).toBe(true);expect(await db.collection("stockDocuments").countDocuments()).toBe(0);}finally{await db.collection("inventory").updateOne({skuId:ids[11]},{$set:{coverage:"known"}});}
 });
 it("rolls back every balance, receipt and movement if the audit fails",async()=>{
  const before=await balances(),beforeMovements=await db.collection("stockMovements").countDocuments();const broken=new Proxy(db,{get(target,key){if(key!=="collection"){const v=Reflect.get(target,key,target);return typeof v==="function"?v.bind(target):v;}return(name:string)=>{const col=target.collection(name);if(name!=="auditLogs")return col;return new Proxy(col,{get(t,k){const v=Reflect.get(t,k,t);return k==="insertOne"?()=>{throw Error("SIM-TEST audit failure");}:typeof v==="function"?v.bind(t):v;}});};}});
  await expect(importCartRestock(client,broken,input)).rejects.toThrow("SIM-TEST audit failure");expect(await balances()).toEqual(before);expect(await db.collection("stockDocuments").countDocuments()).toBe(0);expect(await db.collection("stockMovements").countDocuments()).toBe(beforeMovements);
 });
 it("concurrent setup and replay add exactly ten once per variant and preserve the prior ledger",async()=>{
  const results=await Promise.all([importCartRestock(client,db,input),importCartRestock(client,db,input)]);expect(results.map(r=>r!.result).sort()).toEqual(["AlreadyApplied","Applied"]);expect(new Set(results.map(r=>r!.operationId)).size).toBe(1);expect((await balances()).every(b=>b.q===10&&b.r===0&&b.h===0)).toBe(true);expect(await db.collection("stockDocuments").countDocuments({state:"applied"})).toBe(1);expect(await db.collection("stockMovements").countDocuments({effectKey:"receive"})).toBe(12);expect(await db.collection("auditLogs").countDocuments({action:"stock.owner_approved_simulated_restock"})).toBe(1);expect(await db.collection("moneyEvents").countDocuments()).toBe(0);
 });
 it("all twelve replenished variants can checkout through existing stock reservations without duplicate setup",async()=>{
  await bootstrapCommerce(client,db);await bootstrapCheckout(client,db);const session=await startSession(client,db,{loginEmail:"customer@modeva.test",password}),ctx={sessionRef:session!.ref};
  const write=(action:"create"|"lines"|"quote",target:string,body:unknown,expected:string|null)=>writeCart(client,db,ctx,{action,target,input:body,expected,key:randomBytes(12).toString("hex"),secret});
  let c=(await write("create","new",{},null)).view as CartView;c=(await write("lines",c.id,{lines:ids.map(id=>({skuId:id.toHexString(),qty:1}))},c.version)).view as CartView;const q=(await write("quote",c.id,{fulfillmentMode:"pickup",address:null,method:"online_mock"},c.version)).view as QuoteView;
  const result=await submitCheckout(client,db,ctx,{input:{quoteId:q.id,consent:true},key:randomBytes(12).toString("hex"),secret});expect(result!.operation.state).toBe("succeeded");expect((await balances()).every(b=>b.q===10&&b.r===1)).toBe(true);expect(await db.collection("stockReservations").countDocuments({held:1})).toBe(12);expect((await importCartRestock(client,db,input))!.result).toBe("AlreadyApplied");expect((await balances()).every(b=>b.q===10&&b.r===1)).toBe(true);expect(await db.collection("moneyEvents").countDocuments()).toBe(0);
 });
});
