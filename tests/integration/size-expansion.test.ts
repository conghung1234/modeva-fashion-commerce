import { randomBytes } from "node:crypto";
import { BSON, Long, ObjectId, type Db, type MongoClient } from "mongodb";
import { afterAll, beforeAll, expect, it } from "vitest";
import { createDatabaseClient } from "../../database/client";
import { assertLocalDemoSetup, loadLocalEnvironment } from "../../database/environment";
import { seedDatabase } from "../../database/seeding";
import { bootstrapAccounts, demoIdentities } from "../../database/account-bootstrap";
import { record } from "../../database/account-policy";
import { importEditorial } from "../../database/editorial-import";
import { expandCatalogueSizes } from "../../database/size-expansion";
import { availability, publicProduct } from "../../database/catalogue";
import { sizeExpansionSource, standardSizes } from "../../src/lib/size-expansion";

const name = `modeva_test_${randomBytes(8).toString("hex")}`;
let client: MongoClient;
let db: Db;
let owned = false;
let originalSkus: string;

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
    await db.collection("categories").insertOne({ ...record("SIM-SIZE-TEST"), name: label, slug, parentId: null, state: "published" });
  }
  await importEditorial(client, db, name);
  originalSkus = BSON.EJSON.stringify(await db.collection("skus").find().sort({ _id: 1 }).toArray());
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

it("rejects a changed database target without writing SKUs or guides", async () => {
  const beforeCount = await db.collection("skus").countDocuments();
  await expect(expandCatalogueSizes(client, db, "wrong_database")).rejects.toMatchObject({ status: 409 });
  expect(await db.collection("skus").countDocuments()).toBe(beforeCount);
});

it("expands all published products to S-XXL with balanced stock, preserves existing SKUs, and replays safely", async () => {
  const results = await Promise.all([
    expandCatalogueSizes(client, db, name),
    expandCatalogueSizes(client, db, name),
  ]);
  expect(results.map(r => r?.result).sort()).toEqual(["AlreadyApplied", "Applied"]);

  expect(
    BSON.EJSON.stringify(await db.collection("skus").find({ sourceRef: { $ne: sizeExpansionSource } }).sort({ _id: 1 }).toArray()),
  ).toBe(originalSkus);

  const publishedProducts = await db.collection("products").find({ state: "published" }).toArray();
  expect(publishedProducts.length).toBeGreaterThanOrEqual(15);

  for (const product of publishedProducts) {
    const view = await publicProduct(db, product._id.toHexString());
    const colors = [...new Set(view.skus.map(s => s.colorCode))];
    for (const color of colors) {
      const sizes = view.skus.filter(s => s.colorCode === color).map(s => s.sizeCode);
      for (const expectedSize of standardSizes) {
        expect(sizes).toContain(expectedSize);
      }
    }
    expect(view.sizeGuide).not.toBeNull();
    expect([...new Set((view.sizeGuide!.rows as { sizeCode: string }[]).map(r => r.sizeCode))]).toEqual(
      expect.arrayContaining([...standardSizes]),
    );
    expect("description" in view ? view.description : "").not.toContain("Size M/L chưa có bảng đo riêng.");
  }

  const addedSkus = await db.collection("skus").find({ sourceRef: sizeExpansionSource }).toArray();
  expect(addedSkus.length).toBeGreaterThan(0);
  for (const sku of addedSkus.slice(0, 12)) {
    const balance = (await db.collection("inventory").findOne({ skuId: sku._id }))!;
    expect(balance).toMatchObject({ q: 10, r: 0, h: 0, incoming: 0, coverage: "known" });
    expect(balance.version.equals(Long.fromNumber(2))).toBe(true);
    const movements = await db.collection("stockMovements").find({ skuId: sku._id }).toArray();
    expect(movements.reduce((sum, m) => sum + m.deltaQ, 0)).toBe(balance.q);
    expect(await availability(db, sku._id as ObjectId)).toBe("in_stock");
  }

  // Editorial import replay remains completely compatible.
  expect(await importEditorial(client, db, name)).toMatchObject({ result: "AlreadyApplied" });

  // Replay does not overwrite live reservation changes on expanded SKUs.
  const sampleSku = addedSkus[0];
  await db.collection("inventory").updateOne({ skuId: sampleSku._id }, { $set: { r: 1 }, $inc: { version: Long.ONE } });
  expect(await expandCatalogueSizes(client, db, name)).toMatchObject({ result: "AlreadyApplied" });
  expect((await db.collection("inventory").findOne({ skuId: sampleSku._id }))?.r).toBe(1);
  expect(await db.collection("operations").countDocuments({ sourceRef: sizeExpansionSource })).toBe(1);
});
