import { getDatabase, getDatabaseClient } from "./client";
import { importEditorial } from "./editorial-import";
export async function runEditorialStartup(raw:string){
  const input=JSON.parse(raw);
  if(Object.keys(input).sort().join(",")!=="action,expectedDatabase"||input.action!=="owner_approved_editorial_20261229"||typeof input.expectedDatabase!=="string")throw Error("EDITORIAL_INSTRUCTION_INVALID");
  return importEditorial(await getDatabaseClient(),await getDatabase(),input.expectedDatabase);
}
