import { randomBytes } from "node:crypto";
import { BSON, Long, ObjectId, type Db, type MongoClient } from "mongodb";
import { beforeAll, afterAll, expect, it } from "vitest";
import { createDatabaseClient } from "../../database/client";
import { assertLocalDemoSetup, loadLocalEnvironment } from "../../database/environment";
import { seedDatabase } from "../../database/seeding";
import { bootstrapAccounts, demoIdentities } from "../../database/account-bootstrap";
import { record } from "../../database/account-policy";
import { importEditorial } from "../../database/editorial-import";
import { editorialProducts, editorialSource } from "../../src/lib/editorial-catalogue";
import { publicProduct, availability } from "../../database/catalogue";
const name=`modeva_test_${randomBytes(8).toString("hex")}`;
let client:MongoClient,db:Db,owned=false,original:string;
beforeAll(async()=>{
  loadLocalEnvironment();const env=assertLocalDemoSetup({...process.env,MONGODB_DB:name});client=createDatabaseClient(env.uri);await client.connect();db=client.db(name);
  expect(await db.listCollections().toArray()).toHaveLength(0);owned=true;await seedDatabase(client,db);
  await bootstrapAccounts(client,db,demoIdentities.map(d=>({email:d.email,password:randomBytes(24).toString("base64url")})));
  for(const [slug,label] of [["thoi-trang-nam","Nam"],["thoi-trang-nu","Nữ"]])await db.collection("categories").insertOne({...record("SIM-EDITORIAL-TEST"),name:label,slug,parentId:null,state:"published"});
  original=BSON.EJSON.stringify(await db.collection("products").find().sort({_id:1}).toArray());
});
afterAll(async()=>{try{if(owned&&db.databaseName===name&&/^modeva_test_[a-f0-9]{16}$/.test(name))await db.dropDatabase();}finally{await client?.close();}});
it("rejects a changed database target without catalogue writes",async()=>{
  await expect(importEditorial(client,db,"wrong_database")).rejects.toMatchObject({status:409});
  expect(await db.collection("products").countDocuments()).toBe(2);
});
it("rolls back on identity conflict instead of overwriting or partially importing",async()=>{
  const id=new ObjectId(editorialProducts[12].id);
  const originalProduct=(await db.collection("products").findOne())!;
  await db.collection("products").insertOne({...originalProduct,_id:id,slug:"occupied-editorial-id"});
  try{await expect(importEditorial(client,db,name)).rejects.toMatchObject({status:409});expect(await db.collection("products").countDocuments({sourceRef:editorialSource})).toBe(0);expect(await db.collection("skus").countDocuments({sourceRef:editorialSource})).toBe(0);}finally{await db.collection("products").deleteOne({_id:id});}
});
it("adds public products with matching media/prices and sourced stock, preserves originals and replays safely",async()=>{
  const results=await Promise.all([importEditorial(client,db,name),importEditorial(client,db,name)]);
  expect(results.map(r=>r?.result).sort()).toEqual(["AlreadyApplied","Applied"]);
  expect(BSON.EJSON.stringify(await db.collection("products").find({sourceRef:{$ne:editorialSource}}).sort({_id:1}).toArray())).toBe(original);
  for(const p of editorialProducts){const view=await publicProduct(db,p.id);expect(view.name).toBe(p.name);expect("media" in view&&view.media).toEqual([expect.objectContaining({assetKey:p.assetKey,path:`/stitch/${p.image}`})]);expect(view.skus).toHaveLength(2);
    for(const sku of view.skus){expect(sku).toMatchObject({colorCode:p.color,priceVnd:String(p.price),availability:"in_stock"});const b=(await db.collection("inventory").findOne({skuId:new ObjectId(sku.id)}))!;expect(b).toMatchObject({q:10,r:0,h:0});const movements=await db.collection("stockMovements").find({skuId:b.skuId}).toArray();expect(movements.reduce((n,m)=>n+m.deltaQ,0)).toBe(b.q);}}
  const sku=(await db.collection("skus").findOne({sourceRef:editorialSource}))!;
  await db.collection("inventory").updateOne({skuId:sku._id},{$set:{r:1},$inc:{version:Long.ONE}});
  await importEditorial(client,db,name);expect((await db.collection("inventory").findOne({skuId:sku._id}))?.r).toBe(1);expect(await availability(db,sku._id)).toBe("in_stock");
  expect(await db.collection("operations").countDocuments({sourceRef:editorialSource})).toBe(1);
});
