import { getDatabase, getDatabaseClient } from "./client";
import { expandCatalogueSizes } from "./size-expansion";
import { sizeExpansionAction } from "../src/lib/size-expansion";

export async function runSizeExpansionStartup(raw: string) {
  const input = JSON.parse(raw);
  if (
    Object.keys(input).sort().join(",") !== "action,expectedDatabase" ||
    input.action !== sizeExpansionAction ||
    typeof input.expectedDatabase !== "string"
  ) {
    throw Error("SIZE_EXPANSION_INSTRUCTION_INVALID");
  }
  return expandCatalogueSizes(await getDatabaseClient(), await getDatabase(), input.expectedDatabase);
}
