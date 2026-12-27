import {installMomoLedger} from "../../database/momo-manual";
import {momoLedgerChecksum} from "../../database/momo-ledger-schema";
import {Long,ObjectId,Int32} from "mongodb";
import fs from "node:fs";
import path from "node:path";
import {randomBytes} from "node:crypto";
import {describe,it,expect,beforeAll,afterAll} from "vitest";
import type {Db,MongoClient} from "mongodb";
import {createDatabaseClient} from "../../database/client";
import {assertLocalDemoSetup,loadLocalEnvironment} from "../../database/environment";
import {migrateDatabase} from "../../database/migrations";
import {seedDatabase} from "../../database/seeding";
import {backupDatabase,readBackup,restoreDatabase,databaseFingerprint,type ToolConnection} from "../../database/backup";

describe("quiesced MongoDB Database Tools recovery guards",()=>{
 const suffix=randomBytes(8).toString("hex"),name=`modeva_test_${suffix}`,folder=path.resolve(".backups",`snapshot-${suffix}`),targets=new Set<string>();let client:MongoClient,db:Db,connection:ToolConnection;
 const target=()=>{const n=`modeva_restore_${randomBytes(8).toString("hex")}`;targets.add(n);return client.db(n);};
 beforeAll(async()=>{loadLocalEnvironment();const env=assertLocalDemoSetup({...process.env,MONGODB_DB:name});client=createDatabaseClient(env.uri);await client.connect();db=client.db(name);expect(await db.listCollections().toArray()).toHaveLength(0);await migrateDatabase(client,db);await seedDatabase(client,db);connection={uri:env.uri,container:process.env.MODEVA_SOURCE_TOOLS_CONTAINER??"modeva-foundation-mongo-1"};});
 afterAll(async()=>{try{for(const n of [name,...targets])if(n===name||/^modeva_restore_[a-f0-9]{16}$/.test(n))await client.db(n).dropDatabase();if(path.dirname(folder)===path.resolve(".backups")&&fs.existsSync(folder)){for(const name of ["manifest.json","snapshot.archive.gz"]){const f=path.join(folder,name);if(fs.existsSync(f))fs.unlinkSync(f);}fs.rmdirSync(folder);}}finally{await client?.close();}});
 it("backs up and restores real BSON, validators and indexes without reseeding or changing its source",async()=>{
  const before=await databaseFingerprint(client,db),manifest=await backupDatabase(client,db,folder,connection,name),clone=target();expect(manifest.entries).toHaveLength(24);expect(manifest.fingerprint).toBe(before.fingerprint);expect(readBackup(folder).manifest).toEqual(manifest);
  expect(await restoreDatabase(client,clone,folder,connection)).toMatchObject({result:"Passed",collections:24,fingerprint:before.fingerprint});expect(await databaseFingerprint(client,clone)).toEqual(before);expect(await databaseFingerprint(client,db)).toEqual(before);
 },120000);
 it("refuses non-quiesced dumps, corrupted archives and occupied or non-recovery targets before overwriting data",async()=>{
  await expect(backupDatabase(client,db,folder+"0",connection,"")).rejects.toThrow("BACKUP_QUIESCED_CONFIRMATION_REQUIRED");await expect(restoreDatabase(client,db,folder,connection)).rejects.toThrow("RESTORE_FRESH_NAMESPACE_REQUIRED");
  const occupied=target();await occupied.collection("sentinel").insertOne({owner:"preserve-me"});await expect(restoreDatabase(client,occupied,folder,connection)).rejects.toThrow("RESTORE_TARGET_OCCUPIED");expect(await occupied.collection("sentinel").findOne()).toMatchObject({owner:"preserve-me"});
  const archive=path.join(folder,"snapshot.archive.gz"),original=fs.readFileSync(archive),changed=Buffer.from(original);changed[changed.length-1]^=1;fs.writeFileSync(archive,changed);const empty=target();try{await expect(restoreDatabase(client,empty,folder,connection)).rejects.toThrow("BACKUP_CONTENT_MISMATCH");expect(await empty.listCollections().toArray()).toHaveLength(0);}finally{fs.writeFileSync(archive,original);}
  await db.createCollection("unreviewed");try{await expect(databaseFingerprint(client,db)).rejects.toThrow("BACKUP_COLLECTION_SCOPE_MISMATCH");}finally{await db.collection("unreviewed").drop();}
 });
 it("allows one restore to claim a fresh namespace while a competing restore cannot append duplicates",async()=>{
  const clone=target(),results=await Promise.allSettled([restoreDatabase(client,clone,folder,connection),restoreDatabase(client,clone,folder,connection)]);expect(results.filter(r=>r.status==="fulfilled")).toHaveLength(1);expect((await databaseFingerprint(client,clone)).fingerprint).toBe(readBackup(folder).manifest.fingerprint);expect(await clone.collection("products").countDocuments()).toBe(2);
 },120000);
 it("includes the optional manual MoMo ledger and its private audit payload in verified restore",async()=>{
  await installMomoLedger(db);await db.collection("momoLedger").insertOne({_id:new ObjectId(),schemaVersion:new Int32(1),kind:"command",mode:"sandbox",key:"command:SIM-BACKUP-FIXTURE",version:Long.ONE,orderId:null,actorId:null,recordedAt:new Date(),sourceHash:null,payload:JSON.stringify({digest:"a".repeat(64),action:"confirm",result:{status:"confirmed",privateEvidence:"SIM-TEST-ONLY financial audit source"}})});
  const extra=path.resolve(".backups",`snapshot-${randomBytes(8).toString("hex")}`),before=await databaseFingerprint(client,db),clone=target();try{const manifest=await backupDatabase(client,db,extra,connection,name);expect(manifest.entries).toHaveLength(25);expect(manifest.momoLedgerChecksum).toBe(momoLedgerChecksum);expect(readBackup(extra).manifest.momoLedgerChecksum).toBe(momoLedgerChecksum);expect(await restoreDatabase(client,clone,extra,connection)).toMatchObject({result:"Passed",collections:25,fingerprint:before.fingerprint});expect(await databaseFingerprint(client,clone)).toEqual(before);expect(await clone.collection("momoLedger").countDocuments()).toBe(2);}finally{if(path.dirname(extra)===path.resolve(".backups")&&fs.existsSync(extra)){for(const name of ["manifest.json","snapshot.archive.gz"])fs.unlinkSync(path.join(extra,name));fs.rmdirSync(extra);}}
 },120000);

});
