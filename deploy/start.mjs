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
await import("../server.js");
