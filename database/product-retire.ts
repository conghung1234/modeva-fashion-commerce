import { Long, ObjectId, type Db, type MongoClient } from "mongodb";
import { audit, authorityAvailable, fence, record } from "./account-policy";
import { requireCondition } from "./account-input";

export const productRetireSource = "SIM-PRODUCT-RETIRE-20261230:1";
export const productRetireReference = "SIM-PRODUCT-RETIRE-20261230";
export const productRetireAction = "owner_approved_product_retire_20261230";
export const retiredProductIds = ["71000000000000000000000b"] as const;

const scope = "system:owner-approved-product-retire";

/** Owner-authorized non-destructive product retirement (preserves ledger, orders, and audit history). */
export async function retireOwnerRequestedProducts(client: MongoClient, db: Db, expectedDatabase: string) {
  requireCondition(db.databaseName === expectedDatabase, 409, "PRODUCT_RETIRE_TARGET_CHANGED");
  return client.withSession(s => s.withTransaction(async () => {
    await fence(db, s);
    requireCondition(await authorityAvailable(db, s), 409, "AUTHORITY_REQUIRED");
    const previous = await db.collection("operations").findOne(
      { sourceRef: productRetireSource, scopeKey: scope, intentKey: productRetireReference },
      { session: s },
    );
    if (previous) {
      return { result: "AlreadyApplied" as const, retiredIds: [...retiredProductIds] };
    }

    const ids = retiredProductIds.map(id => new ObjectId(id));
    const productResult = await db.collection("products").updateMany(
      { _id: { $in: ids }, state: { $ne: "retired" } },
      { $set: { state: "retired" }, $inc: { version: Long.ONE } },
      { session: s },
    );
    const skuResult = await db.collection("skus").updateMany(
      { productId: { $in: ids }, state: { $ne: "retired" } },
      { $set: { state: "retired" }, $inc: { version: Long.ONE } },
      { session: s },
    );

    const opId = new ObjectId();
    await db.collection("operations").insertOne({
      ...record(productRetireSource, null, opId),
      scopeKey: scope,
      kind: "catalogue",
      intentKey: productRetireReference,
      inputSnapshot: JSON.stringify({
        action: "product_retire",
        productIds: [...retiredProductIds],
        retiredProducts: productResult.modifiedCount,
        retiredSkus: skuResult.modifiedCount,
      }),
      orderId: null,
      returnCaseId: null,
      state: "succeeded",
      assignedTo: null,
      nextAction: "Owner-approved product retirement applied.",
      approval: null,
      evidenceRefs: [productRetireSource],
      handoffAssessment: "not_applicable",
      stopResult: "not_applicable",
      reconcileLines: [],
      resultRef: `product:${retiredProductIds[0]}`,
    }, { session: s });

    await audit(
      db,
      "catalogue.owner_approved_product_retire",
      "product",
      retiredProductIds[0],
      null,
      s,
      opId,
      "applied",
      {
        reason: productRetireSource,
        changes: [
          {
            fieldPath: "state",
            beforeText: "published",
            afterText: JSON.stringify({
              state: "retired",
              productIds: [...retiredProductIds],
              retiredProducts: productResult.modifiedCount,
              retiredSkus: skuResult.modifiedCount,
            }),
          },
        ],
      },
    );

    return {
      result: "Applied" as const,
      retiredProducts: productResult.modifiedCount,
      retiredSkus: skuResult.modifiedCount,
      retiredIds: [...retiredProductIds],
    };
  }, { readConcern: { level: "snapshot" }, writeConcern: { w: "majority" } }));
}
