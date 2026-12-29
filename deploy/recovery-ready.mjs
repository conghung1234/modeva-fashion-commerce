/** Poll only the newly owned recovery fixture; never reuse a failed topology. */
export async function waitRecoveryPrimary(createClient, {attempts=120,pause=()=>new Promise(resolve=>setTimeout(resolve,500))}={}) {
 for(let attempt=0;attempt<attempts;attempt++){
  const client=createClient();
  try{
   await client.connect();
   const db=client.db("admin"),hello=await db.command({hello:1});
   if(hello.setName&&hello.setName!=="rs_recovery")throw Error("RECOVERY_REPLICA_SET_MISMATCH");
   if(hello.isWritablePrimary&&hello.setName==="rs_recovery")return;
   if(!hello.setName)await db.command({replSetInitiate:{_id:"rs_recovery",members:[{_id:0,host:"127.0.0.1:27019"}]}});
  }catch(error){
   if(error?.message==="RECOVERY_REPLICA_SET_MISMATCH")throw error;
   // Startup, connection and election failures may recover on the next attempt.
  }finally{await client.close();}
  if(attempt+1<attempts)await pause();
 }
 throw Error("RECOVERY_REPLICA_SET_NOT_READY");
}
