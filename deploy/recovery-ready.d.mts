type RecoveryProbe = {
 connect():Promise<unknown>;
 db(name:string):{command(input:Record<string,unknown>):Promise<{setName?:string;isWritablePrimary?:boolean}>};
 close():Promise<unknown>;
};
export function waitRecoveryPrimary(createClient:()=>RecoveryProbe,options?:{attempts?:number;pause?:()=>Promise<void>}):Promise<void>;
