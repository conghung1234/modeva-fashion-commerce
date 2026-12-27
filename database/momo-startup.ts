import {z} from "zod";
import {getDatabase,getDatabaseClient} from "./client";
import {designateMomoReviewer,installMomoLedger,configuredMomoMode} from "./momo-manual";
import {momoLedgerName,verifyMomoLedger} from "./momo-ledger-schema";
const instruction=z.discriminatedUnion("action",[
 z.object({action:z.literal("inspect"),email:z.email()}).strict(),
 z.object({action:z.literal("designate"),email:z.email(),mode:z.enum(["sandbox","live"]),expectedUserId:z.string().regex(/^[a-f0-9]{24}$/),expected:z.string().regex(/^[1-9][0-9]*$/),authorizationRef:z.string().min(8).max(200),expiresAt:z.iso.datetime(),scope:z.enum(["store","assigned"])}).strict()
]);
// Operator-only environment instruction. No HTTP route, default setup, core migration or seed.
export async function runMomoStartup(raw:string){
 if(raw.length>8192)throw Error("MOMO_INSTRUCTION_INVALID");const v=instruction.parse(JSON.parse(raw));const client=await getDatabaseClient(),db=await getDatabase();
 const user=await db.collection("users").findOne({loginKey:v.email.trim().toLowerCase()});
 if(v.action==="inspect")return{action:v.action,found:!!user,...(user?{userId:user._id.toHexString(),version:user.version.toString(),authVersion:user.authVersion.toString(),active:user.state==="active",credentialPresent:!!user.authHandle}:{}),ledgerInstalled:await verifyMomoLedger(db),mode:configuredMomoMode()};
 if(!user||user._id.toHexString()!==v.expectedUserId||user.version.toString()!==v.expected||user.state!=="active"||!user.authHandle)throw Error("MOMO_IDENTITY_CHANGED");
 if(configuredMomoMode()!==v.mode)throw Error("MOMO_MODE_MISMATCH");
 await installMomoLedger(db);
 const old=await db.collection(momoLedgerName).findOne({key:`authority:${v.mode}:${v.expectedUserId}`,kind:"authority",mode:v.mode});
 if(old){const p=JSON.parse(old.payload);if(p.authorizationRef!==v.authorizationRef||p.scope!==v.scope||p.expiresAt!==v.expiresAt||p.revoked||p.authVersion!==user.authVersion.toString())throw Error("MOMO_AUTHORITY_CONFLICT");return{action:v.action,result:"AlreadyDesignated",userId:v.expectedUserId,mode:v.mode};}
 const result=await designateMomoReviewer(client,db,v);return{action:v.action,result:"Designated",...result};
}
