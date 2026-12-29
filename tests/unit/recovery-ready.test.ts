import {describe,it,expect,vi} from "vitest";
import {waitRecoveryPrimary} from "../../deploy/recovery-ready.mjs";

function client(replies:Array<Error|{ok?:number;setName?:string;isWritablePrimary?:boolean}>,connectionFailure=false){
 const command=vi.fn(async()=>{const reply=replies.shift();if(reply instanceof Error)throw reply;return reply??{};});
 return {connect:vi.fn(async()=>{if(connectionFailure)throw Error("starting");}),db:vi.fn(()=>({command})),close:vi.fn(async()=>{}),command};
}
describe("owned recovery replica readiness",()=>{
 it("replaces a failed connection and waits for the expected primary after initiation",async()=>{
  const clients=[client([],true),client([{isWritablePrimary:false},{ok:1}]),client([{setName:"rs_recovery",isWritablePrimary:false}]),client([{setName:"rs_recovery",isWritablePrimary:true}])];
  let index=0;const pause=vi.fn(async()=>{});
  await waitRecoveryPrimary(()=>clients[index++],{attempts:4,pause});
  expect(index).toBe(4);expect(pause).toHaveBeenCalledTimes(3);
  for(const c of clients){expect(c.connect).toHaveBeenCalledTimes(1);expect(c.close).toHaveBeenCalledTimes(1);}
  expect(clients[1].command).toHaveBeenNthCalledWith(2,{replSetInitiate:{_id:"rs_recovery",members:[{_id:0,host:"127.0.0.1:27019"}]}});
  expect(clients[2].command).toHaveBeenCalledTimes(1);
 });
 it("recovers from a failed hello with a fresh client",async()=>{
  const first=client([Error("topology closed")]),second=client([{setName:"rs_recovery",isWritablePrimary:true}]);
  const factory=vi.fn().mockReturnValueOnce(first).mockReturnValueOnce(second);
  await waitRecoveryPrimary(factory,{attempts:2,pause:async()=>{}});
  expect(factory).toHaveBeenCalledTimes(2);expect(first.close).toHaveBeenCalledOnce();expect(second.close).toHaveBeenCalledOnce();
 });
 it("rejects another replica set without initiating or retrying it",async()=>{
  const other=client([{setName:"rs0",isWritablePrimary:true}]),factory=vi.fn(()=>other);
  await expect(waitRecoveryPrimary(factory,{attempts:2,pause:async()=>{}})).rejects.toThrow("RECOVERY_REPLICA_SET_MISMATCH");
  expect(factory).toHaveBeenCalledOnce();expect(other.command).toHaveBeenCalledOnce();expect(other.close).toHaveBeenCalledOnce();
 });
 it("fails closed when the expected set never elects a primary",async()=>{
  const clients:ReturnType<typeof client>[]=[];
  await expect(waitRecoveryPrimary(()=>{const c=client([{setName:"rs_recovery",isWritablePrimary:false}]);clients.push(c);return c;},{attempts:2,pause:async()=>{}})).rejects.toThrow("RECOVERY_REPLICA_SET_NOT_READY");
  expect(clients).toHaveLength(2);for(const c of clients)expect(c.close).toHaveBeenCalledOnce();
 });
});
