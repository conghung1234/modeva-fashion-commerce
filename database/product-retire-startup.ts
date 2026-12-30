import { getDatabase, getDatabaseClient } from "./client";
import { productRetireAction, retireOwnerRequestedProducts } from "./product-retire";

export async function runProductRetireStartup(raw: string) {
  const input = JSON.parse(raw);
  if (
    Object.keys(input).sort().join(",") !== "action,expectedDatabase" ||
    input.action !== productRetireAction ||
    typeof input.expectedDatabase !== "string"
  ) {
    throw Error("PRODUCT_RETIRE_INSTRUCTION_INVALID");
  }
  return retireOwnerRequestedProducts(await getDatabaseClient(), await getDatabase(), input.expectedDatabase);
}
