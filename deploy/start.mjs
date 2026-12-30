import { runtimeConfiguration } from "./runtime-config.mjs";
const config = runtimeConfiguration();
if (!config.valid) { console.error(JSON.stringify({ error: "DEPLOY_CONFIGURATION_REQUIRED", issues: config.issues })); process.exit(1); }
if (process.env.MODEVA_MOMO_SETUP_INSTRUCTION) {
  try {
    const {runMomoStartup}=await import("../.maintenance/database/momo-startup.js");
    console.log(JSON.stringify({momoMaintenance:await runMomoStartup(process.env.MODEVA_MOMO_SETUP_INSTRUCTION)}));
    delete process.env.MODEVA_MOMO_SETUP_INSTRUCTION;
  } catch { console.error(JSON.stringify({error:"MOMO_MAINTENANCE_FAILED"})); process.exit(1); }
}
// Run in this process so the Node server receives SIGTERM directly.
if (process.env.MODEVA_STOREFRONT_SETUP_INSTRUCTION) {
  try {
    const {runStorefrontStartup}=await import("../.maintenance/database/storefront-startup.js");
    console.log(JSON.stringify({storefrontMaintenance:await runStorefrontStartup(process.env.MODEVA_STOREFRONT_SETUP_INSTRUCTION)}));
    delete process.env.MODEVA_STOREFRONT_SETUP_INSTRUCTION;
  } catch (error) {
    const cause=error instanceof Error&&/^[A-Z_]+$/.test(error.message)?error.message:"UNAVAILABLE";
    console.error(JSON.stringify({error:"STOREFRONT_MAINTENANCE_FAILED",cause})); process.exit(1);
  }
}
if (process.env.MODEVA_EDITORIAL_SETUP_INSTRUCTION) {
  try {
    const {runEditorialStartup}=await import("../.maintenance/database/editorial-startup.js");
    console.log(JSON.stringify({editorialMaintenance:await runEditorialStartup(process.env.MODEVA_EDITORIAL_SETUP_INSTRUCTION)}));
    delete process.env.MODEVA_EDITORIAL_SETUP_INSTRUCTION;
  } catch { console.error(JSON.stringify({error:"EDITORIAL_MAINTENANCE_FAILED"})); process.exit(1); }
}
const sizeExpansionInstruction = process.env.MODEVA_SIZE_EXPANSION_INSTRUCTION || (process.env.RENDER === "true" && process.env.MONGODB_DB === "modeva_restore_c84f26b910ae735d" ? JSON.stringify({ action: "owner_approved_size_expansion_20261230", expectedDatabase: "modeva_restore_c84f26b910ae735d" }) : "");
if (sizeExpansionInstruction) {
  try {
    const {runSizeExpansionStartup}=await import("../.maintenance/database/size-expansion-startup.js");
    console.log(JSON.stringify({sizeExpansionMaintenance:await runSizeExpansionStartup(sizeExpansionInstruction)}));
    delete process.env.MODEVA_SIZE_EXPANSION_INSTRUCTION;
  } catch (error) {
    const cause=error instanceof Error&&/^[A-Z_]+$/.test(error.message)?error.message:"UNAVAILABLE";
    console.error(JSON.stringify({error:"SIZE_EXPANSION_MAINTENANCE_FAILED",cause})); process.exit(1);
  }
}
const productRetireInstruction = process.env.MODEVA_PRODUCT_RETIRE_INSTRUCTION || (process.env.RENDER === "true" && process.env.MONGODB_DB === "modeva_restore_c84f26b910ae735d" ? JSON.stringify({ action: "owner_approved_product_retire_20261230", expectedDatabase: "modeva_restore_c84f26b910ae735d" }) : "");
if (productRetireInstruction) {
  try {
    const {runProductRetireStartup}=await import("../.maintenance/database/product-retire-startup.js");
    console.log(JSON.stringify({productRetireMaintenance:await runProductRetireStartup(productRetireInstruction)}));
    delete process.env.MODEVA_PRODUCT_RETIRE_INSTRUCTION;
  } catch (error) {
    const cause=error instanceof Error&&/^[A-Z_]+$/.test(error.message)?error.message:"UNAVAILABLE";
    console.error(JSON.stringify({error:"PRODUCT_RETIRE_MAINTENANCE_FAILED",cause})); process.exit(1);
  }
}
await import("../server.js");
