import { randomBytes } from "node:crypto";
import { ObjectId, type Db, type MongoClient } from "mongodb";
import { afterAll, beforeAll, expect, it } from "vitest";
import { createDatabaseClient } from "../../database/client";
import { assertLocalDemoSetup, loadLocalEnvironment } from "../../database/environment";
import { seedDatabase } from "../../database/seeding";
import { bootstrapAccounts, demoIdentities } from "../../database/account-bootstrap";
import { record } from "../../database/account-policy";
import { importEditorial } from "../../database/editorial-import";
import { publicProduct, searchProducts } from "../../database/catalogue";
import { productRetireSource, retireOwnerRequestedProducts, retiredProductIds } from "../../database/product-retire";

const name = `modeva_test_${randomBytes(8).toString("hex")}`;
let client: MongoClient;
let db: Db;
let owned = false;

beforeAll(async () => {
  loadLocalEnvironment();
  const env = assertLocalDemoSetup({ ...process.env, MONGODB_DB: name });
  client = createDatabaseClient(env.uri);
  await client.connect();
  db = client.db(name);
  expect(await db.listCollections().toArray()).toHaveLength(0);
  owned = true;
  await seedDatabase(client, db);
  await bootstrapAccounts(
    client,
    db,
    demoIdentities.map(d => ({ email: d.email, password: randomBytes(24).toString("base64url") })),
  );
  for (const [slug, label] of [["thoi-trang-nam", "Nam"], ["thoi-trang-nu", "Nữ"]]) {
    await db.collection("categories").insertOne({ ...record("SIM-RETIRE-TEST"), name: label, slug, parentId: null, state: "published" });
  }
  await importEditorial(client, db, name);
});

afterAll(async () => {
  try {
    if (owned && db.databaseName === name && /^modeva_test_[a-f0-9]{16}$/.test(name)) {
      await db.dropDatabase();
    }
  } finally {
    await client?.close();
  }
});

it("rejects a changed database target without retiring products", async () => {
  await expect(retireOwnerRequestedProducts(client, db, "wrong_database")).rejects.toMatchObject({ status: 409 });
  const target = await db.collection("products").findOne({ _id: new ObjectId(retiredProductIds[0]) });
  expect(target?.state).toBe("published");
});

it("retires the owner-requested product and SKUs, hides it from public storefront, preserves editorial replay, and replays safely", async () => {
  const results = await Promise.all([
    retireOwnerRequestedProducts(client, db, name),
    retireOwnerRequestedProducts(client, db, name),
  ]);
  expect(results.map(r => r?.result).sort()).toEqual(["AlreadyApplied", "Applied"]);

  await expect(publicProduct(db, retiredProductIds[0])).rejects.toMatchObject({ status: 404 });
  const search = await searchProducts(db, { q: "cài nút", sort: "newest", limit: 20 });
  expect(search.items.some(item => item.id === retiredProductIds[0])).toBe(false);

  const skus = await db.collection("skus").find({ productId: new ObjectId(retiredProductIds[0]) }).toArray();
  expect(skus.length).toBeGreaterThan(0);
  expect(skus.every(s => s.state === "retired")).toBe(true);

  expect(await importEditorial(client, db, name)).toMatchObject({ result: "AlreadyApplied" });
  expect(await retireOwnerRequestedProducts(client, db, name)).toMatchObject({ result: "AlreadyApplied" });
  expect(await db.collection("operations").countDocuments({ sourceRef: productRetireSource })).toBe(1);
});
