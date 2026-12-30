import { Long, ObjectId, type AnyBulkWriteOperation, type Db, type Document, type MongoClient } from "mongodb";
import {
  buildSizeGuide,
  expandedSkuCode,
  sizeExpansionQtyPerVariant,
  sizeExpansionReference,
  sizeExpansionSource,
  standardSizes,
} from "../src/lib/size-expansion";
import { audit, authorityAvailable, fence, record } from "./account-policy";
import { requireCondition } from "./account-input";
import { guide } from "./catalogue-input";

const scope = "system:owner-approved-size-expansion";
const obsoleteEditorialGuideNote = " Size M/L chưa có bảng đo riêng.";

/** Narrow, owner-authorized additive 5-size expansion. Preserves all existing SKUs, stock, and history. */
export async function expandCatalogueSizes(client: MongoClient, db: Db, expectedDatabase: string) {
  requireCondition(db.databaseName === expectedDatabase, 409, "SIZE_EXPANSION_TARGET_CHANGED");
  return client.withSession(s => s.withTransaction(async () => {
    await fence(db, s);
    requireCondition(await authorityAvailable(db, s), 409, "AUTHORITY_REQUIRED");
    const previous = await db.collection("operations").findOne(
      { sourceRef: sizeExpansionSource, scopeKey: scope, intentKey: sizeExpansionReference },
      { session: s },
    );
    if (previous) {
      const addedSkus = await db.collection("skus").countDocuments({ sourceRef: sizeExpansionSource }, { session: s });
      return { result: "AlreadyApplied" as const, addedSkus };
    }

    const products = await db.collection("products").find({ state: "published" }, { session: s }).sort({ _id: 1 }).toArray();
    const productIds = products.map(p => p._id);
    const allCodes = await db.collection("skus").find({}, { projection: { code: 1 }, session: s }).toArray();
    const usedCodes = new Set<string>(allCodes.map(item => String(item.code)));
    const activeSkus = productIds.length
      ? await db.collection("skus").find({ productId: { $in: productIds }, state: "active" }, { session: s }).sort({ _id: 1 }).toArray()
      : [];

    const skusByProduct = new Map<string, Document[]>();
    for (const sku of activeSkus) {
      const key = sku.productId.toHexString();
      const bucket = skusByProduct.get(key) ?? [];
      bucket.push(sku);
      skusByProduct.set(key, bucket);
    }

    const opId = new ObjectId();
    const docId = new ObjectId();
    const newSkus: Document[] = [];
    const newBalances: Document[] = [];
    const newMovements: Document[] = [];
    const receiptLines: Document[] = [];
    const productUpdates: AnyBulkWriteOperation<Document>[] = [];
    const qty = sizeExpansionQtyPerVariant;

    for (const product of products) {
      const existing = skusByProduct.get(product._id.toHexString()) ?? [];
      if (!existing.length) continue;

      const byColor = new Map<string, Document[]>();
      for (const sku of existing) {
        const color = String(sku.colorCode);
        const bucket = byColor.get(color) ?? [];
        bucket.push(sku);
        byColor.set(color, bucket);
      }

      const productSizes = new Set<string>(existing.map(sku => String(sku.sizeCode)));
      for (const colorSkus of byColor.values()) {
        const presentSizes = new Set<string>(colorSkus.map(sku => String(sku.sizeCode)));
        const template = colorSkus[0];
        for (const targetSize of standardSizes) {
          if (presentSizes.has(targetSize)) continue;
          const skuId = new ObjectId();
          const code = expandedSkuCode(String(template.code), String(template.sizeCode), targetSize, usedCodes);
          newSkus.push({
            ...record(sizeExpansionSource, null, skuId),
            productId: product._id,
            code,
            sizeCode: targetSize,
            colorCode: String(template.colorCode),
            currentPriceVnd: template.currentPriceVnd,
            state: "active",
          });
          newBalances.push({
            ...record(sizeExpansionSource),
            version: Long.fromNumber(2),
            skuId,
            q: qty,
            r: 0,
            h: 0,
            incoming: 0,
            coverage: "known",
            lastOperationId: opId,
          });
          newMovements.push(
            {
              ...record(sizeExpansionSource),
              skuId,
              operationId: opId,
              effectKey: "opening_zero",
              kind: "receipt",
              deltaQ: 0,
              deltaR: 0,
              deltaH: 0,
              balanceVersionBefore: Long.ZERO,
              balanceVersionAfter: Long.ONE,
              reservationId: null,
              qBefore: 0,
              rBefore: 0,
              hBefore: 0,
              qAfter: 0,
              rAfter: 0,
              hAfter: 0,
              documentId: null,
              documentLineId: null,
              correctsId: null,
            },
            {
              ...record(`SIM-P09-04:${sizeExpansionReference}`),
              occurredAt: null,
              skuId,
              operationId: opId,
              effectKey: "receive",
              kind: "receipt",
              deltaQ: qty,
              deltaR: 0,
              deltaH: 0,
              balanceVersionBefore: Long.ONE,
              balanceVersionAfter: Long.fromNumber(2),
              reservationId: null,
              qBefore: 0,
              rBefore: 0,
              hBefore: 0,
              qAfter: qty,
              rAfter: 0,
              hAfter: 0,
              documentId: docId,
              documentLineId: skuId.toHexString(),
              correctsId: null,
            },
          );
          receiptLines.push({
            lineId: skuId.toHexString(),
            skuId,
            expectedQty: qty,
            receivedQty: qty,
            goodQty: qty,
            quarantineQty: 0,
            countedQty: null,
            qAtCount: null,
            comparisonVersion: null,
            deltaQ: null,
            inspectionRef: "SIM-ONLY-OWNER-APPROVED",
            returnLineId: null,
          });
          productSizes.add(targetSize);
        }
      }

      const sizeGuide = guide.parse(
        buildSizeGuide(
          { name: String(product.name), slug: String(product.slug), sizeGuide: product.sizeGuide ?? null },
          [...productSizes],
        ),
      );
      const description = typeof product.description === "string"
        ? product.description.replace(obsoleteEditorialGuideNote, "")
        : product.description;

      productUpdates.push({
        updateOne: {
          filter: { _id: product._id, version: product.version },
          update: {
            $set: {
              sizeGuide,
              ...(description !== product.description ? { description } : {}),
            },
            $inc: { version: Long.ONE },
          },
        },
      });
    }

    if (newSkus.length) {
      await db.collection("skus").insertMany(newSkus, { session: s });
      await db.collection("inventory").insertMany(newBalances, { session: s });
      await db.collection("stockMovements").insertMany(newMovements, { session: s });
      await db.collection("stockDocuments").insertOne({
        ...record(sizeExpansionSource, null, docId),
        kind: "receipt",
        reference: sizeExpansionReference,
        sourceReceiptKey: sizeExpansionReference,
        supplierEvidenceRef: sizeExpansionSource,
        physicalReceiptRef: `SIM-ONLY:${sizeExpansionReference}`,
        returnCaseId: null,
        countDocumentId: null,
        approval: null,
        state: "applied",
        appliedOperationId: opId,
        lines: receiptLines,
      }, { session: s });
    }

    if (productUpdates.length) {
      const result = await db.collection("products").bulkWrite(productUpdates, { session: s });
      requireCondition(result.modifiedCount === productUpdates.length, 409, "SIZE_EXPANSION_CONFLICT");
    }

    await db.collection("operations").insertOne({
      ...record(sizeExpansionSource, null, opId),
      scopeKey: scope,
      kind: "stock_apply",
      intentKey: sizeExpansionReference,
      inputSnapshot: JSON.stringify({
        action: "size_expansion",
        sizes: [...standardSizes],
        updatedProducts: productUpdates.length,
        addedSkus: newSkus.length,
        quantityPerVariant: qty,
      }),
      orderId: null,
      returnCaseId: null,
      state: "succeeded",
      assignedTo: null,
      nextAction: "Owner-approved simulated 5-size expansion only.",
      approval: null,
      evidenceRefs: [sizeExpansionSource],
      handoffAssessment: "not_applicable",
      stopResult: "not_applicable",
      reconcileLines: [],
      resultRef: newSkus.length ? `stockDocument:${docId}` : `products:${productUpdates.length}`,
    }, { session: s });

    await audit(
      db,
      "catalogue.owner_approved_size_expansion",
      newSkus.length ? "stockDocument" : "catalogue",
      (newSkus.length ? docId : opId).toHexString(),
      null,
      s,
      opId,
      "applied",
      {
        reason: sizeExpansionSource,
        changes: [
          {
            fieldPath: "size_expansion",
            beforeText: null,
            afterText: JSON.stringify({
              sizes: [...standardSizes],
              updatedProducts: productUpdates.length,
              addedSkus: newSkus.length,
              quantityPerVariant: qty,
            }),
          },
        ],
      },
    );

    return {
      result: "Applied" as const,
      updatedProducts: productUpdates.length,
      addedSkus: newSkus.length,
      quantityPerVariant: qty,
    };
  }, { readConcern: { level: "snapshot" }, writeConcern: { w: "majority" } }));
}
