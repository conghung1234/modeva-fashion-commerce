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
await import("../server.js");
