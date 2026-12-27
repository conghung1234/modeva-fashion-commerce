import model from "../docs/06-system-design/momo-ledger-model.json" with {type:"json"};
import { createHash } from "node:crypto";
import { BSON, type Db, type IndexDescription } from "mongodb";
export const momoLedgerName = "momoLedger";
export const momoLedgerValidator=model.validator;
export const momoLedgerIndexes=model.indexes as unknown as IndexDescription[];
export const momoLedgerChecksum=createHash("sha256").update(JSON.stringify([momoLedgerValidator,momoLedgerIndexes])).digest("hex");
export async function verifyMomoLedger(db:Db){
  const [info]=await db.listCollections({name:momoLedgerName}).toArray();if(!info)return false;
  if(BSON.EJSON.stringify(("options"in info?info.options?.validator:null))!==BSON.EJSON.stringify(momoLedgerValidator))throw Error("MOMO_SCHEMA_DRIFT");
  const indexes=await db.collection(momoLedgerName).indexes();for(const expected of momoLedgerIndexes){const actual=indexes.find(i=>i.name===expected.name);if(!actual||JSON.stringify(actual.key)!==JSON.stringify(expected.key)||!!actual.unique!==!!("unique"in expected&&expected.unique)||JSON.stringify(actual.partialFilterExpression)!==JSON.stringify("partialFilterExpression"in expected?expected.partialFilterExpression:undefined))throw Error("MOMO_INDEX_DRIFT");}
  const receipt=await db.collection(momoLedgerName).findOne({kind:"schema",key:"schema:MOMO-MANUAL-1"});if(receipt?.payload!==momoLedgerChecksum)throw Error("MOMO_SCHEMA_RECEIPT_REQUIRED");return true;
}

export async function hasManualMomo(db:Db,orderId:import("mongodb").ObjectId,session?:import("mongodb").ClientSession){return !!await db.collection(momoLedgerName).findOne({kind:"case",orderId},{session,projection:{_id:1}});}
