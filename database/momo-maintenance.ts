import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { getDatabase,getDatabaseClient } from "./client";
import { loadLocalEnvironment } from "./environment";
import { designateMomoReviewer,installMomoLedger,revokeMomoReviewer } from "./momo-manual";
async function main(){
 loadLocalEnvironment();const [action,file,...extra]=process.argv.slice(2);if(extra.length)throw Error("MOMO_ARGUMENT_INVALID");
 const client=await getDatabaseClient();try{const db=await getDatabase();if(action==="install"&&!file){await installMomoLedger(db);console.log(JSON.stringify({result:"Installed",existingDocumentsRewritten:false,financialAuthorityGranted:false}));return;}
 const folder=path.resolve(".credentials"),target=path.resolve(file??"");if(path.dirname(target)!==folder||fs.lstatSync(target).isSymbolicLink()||fs.statSync(target).size>8192)throw Error("MOMO_PRIVATE_INSTRUCTION_REQUIRED");const input=JSON.parse(fs.readFileSync(target,"utf8"));
 if(action==="designate"){const v=z.object({email:z.email(),mode:z.enum(["sandbox","live"]),expectedUserId:z.string().optional(),scope:z.enum(["store","assigned"]).optional(),expected:z.string().regex(/^[1-9][0-9]*$/),authorizationRef:z.string(),expiresAt:z.string()}).strict().parse(input);console.log(JSON.stringify(await designateMomoReviewer(client,db,v)));}
 else if(action==="revoke"){const v=z.object({id:z.string(),expected:z.string(),authorizationRef:z.string()}).strict().parse(input);console.log(JSON.stringify(await revokeMomoReviewer(client,db,v.id,v.expected,v.authorizationRef)));}else throw Error("MOMO_ARGUMENT_INVALID");
 }finally{await client.close();}
}
main().catch(e=>{console.error(e instanceof Error&&/^[A-Z_]+$/.test(e.message)?e.message:"MOMO_MAINTENANCE_FAILED");process.exitCode=1;});
