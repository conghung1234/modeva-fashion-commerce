import {getDatabase,getDatabaseClient} from "./client";
import {importCartRestock} from "./cart-restock";
export async function runStorefrontStartup(raw:string){if(raw.length>8192)throw Error("STOREFRONT_INSTRUCTION_INVALID");return importCartRestock(await getDatabaseClient(),await getDatabase(),JSON.parse(raw));}
