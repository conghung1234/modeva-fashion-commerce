import {z} from "zod";
import {ObjectId,type Db,type Document} from "mongodb";
import {momoLedgerName,verifyMomoLedger} from "./momo-ledger-schema";
import type {MomoMode} from "./momo-manual";
const money=z.string().regex(/^[1-9][0-9]{0,11}$/);
export const caseData=z.object({status:z.enum(["pending","confirmed","needs_information"]),revision:z.string(),orderVersion:z.string(),consentRef:z.string(),amountVnd:money,memo:z.string(),orderCode:z.string(),claimId:z.string(),merchantOrderEvidence:z.string().max(4000),walletHash:z.string(),receiptId:z.string().nullable(),reason:z.string().max(500),confirmedBy:z.string().nullable()}).strict();
export function publicReview(row:Document|null){if(!row)return null;const p=caseData.parse(JSON.parse(row.payload));return{id:row._id.toHexString(),version:row.version.toString(),mode:row.mode as MomoMode,status:p.status,amountVnd:p.amountVnd,orderCode:p.orderCode,receiptConfirmed:p.status==="confirmed",reason:p.status==="needs_information"?p.reason:null};}
export type ManualMomoReview=NonNullable<ReturnType<typeof publicReview>>;
export async function readManualReview(db:Db,id:string,mode:MomoMode=z.enum(["sandbox","live"]).parse(process.env.MODEVA_MOMO_MODE??"sandbox")){const row=await db.collection(momoLedgerName).findOne({key:`case:${mode}:${new ObjectId(id)}`,kind:"case",mode});if(!row)return null;await verifyMomoLedger(db);return publicReview(row);}
