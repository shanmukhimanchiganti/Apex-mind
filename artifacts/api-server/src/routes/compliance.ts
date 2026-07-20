import { Router } from "express";
import { db } from "@workspace/db";
import {
  assetsTable,
  complianceChecksTable,
  complianceRegulationsTable,
  workOrdersTable,
  notificationsTable,
  activityFeedTable,
} from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { GoogleGenerativeAI } from "@google/generative-ai";

const router = Router();

function getGemini() {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY not set");
  return new GoogleGenerativeAI(key);
}

async function enrichCheck(check: typeof complianceChecksTable.$inferSelect) {
  const [asset, reg] = await Promise.all([
    db.select().from(assetsTable).where(eq(assetsTable.id, check.assetId)).limit(1),
    db.select().from(complianceRegulationsTable).where(eq(complianceRegulationsTable.id, check.regulationId)).limit(1),
  ]);

  if (!asset[0] || !reg[0]) return null;

  const a = asset[0];
  const r = reg[0];

  // Determine current value from threshold parameter
  let currentValue = 0;
  if (r.thresholdParam === "temp") currentValue = parseFloat(a.currentTemp);
  else if (r.thresholdParam === "vibration") currentValue = parseFloat(a.currentVibration);
  else if (r.thresholdParam === "flow") currentValue = parseFloat(a.currentFlow);
  else currentValue = 0;

  return {
    id: check.id,
    assetId: a.id,
    assetTag: a.tag,
    assetName: a.name,
    regulationCode: r.code,
    regulationClause: r.clause,
    thresholdParam: r.thresholdParam,
    thresholdValue: parseFloat(r.thresholdValue),
    currentValue,
    status: check.status,
    gapJustification: check.gapJustification ?? null,
    evaluatedAt: check.evaluatedAt.toISOString(),
  };
}

router.get("/compliance", async (_req, res) => {
  const checks = await db
    .select()
    .from(complianceChecksTable)
    .orderBy(desc(complianceChecksTable.evaluatedAt));

  const enriched = await Promise.all(checks.map(enrichCheck));
  res.json(enriched.filter(Boolean));
});

router.get("/compliance/summary", async (_req, res) => {
  const checks = await db.select().from(complianceChecksTable);
  const passCount = checks.filter((c) => c.status === "Pass").length;
  const gapCount = checks.filter((c) => c.status === "Gap").length;

  // Critical gaps: gaps where current value significantly exceeds threshold
  const enriched = await Promise.all(checks.filter((c) => c.status === "Gap").map(enrichCheck));
  const criticalGaps = enriched.filter((e) => e && e.currentValue > e.thresholdValue * 1.1).length;

  const lastCheck = checks.sort((a, b) => b.evaluatedAt.getTime() - a.evaluatedAt.getTime())[0];

  res.json({
    totalChecks: checks.length,
    passCount,
    gapCount,
    criticalGaps,
    lastRunAt: lastCheck?.evaluatedAt.toISOString() ?? new Date().toISOString(),
  });
});

router.post("/compliance/run", async (_req, res) => {
  const [assets, regs] = await Promise.all([
    db.select().from(assetsTable),
    db.select().from(complianceRegulationsTable),
  ]);

  let newGaps = 0;
  let resolved = 0;
  let checksRun = 0;

  for (const reg of regs) {
    // Apply regulation to a subset of assets
    const targetAssets = assets.slice(0, Math.min(assets.length, 5));

    for (const asset of targetAssets) {
      let currentValue = 0;
      if (reg.thresholdParam === "temp") currentValue = parseFloat(asset.currentTemp);
      else if (reg.thresholdParam === "vibration") currentValue = parseFloat(asset.currentVibration);
      else if (reg.thresholdParam === "flow") currentValue = parseFloat(asset.currentFlow);

      const threshold = parseFloat(reg.thresholdValue);
      const newStatus: "Pass" | "Gap" = currentValue > threshold ? "Gap" : "Pass";

      const existing = await db
        .select()
        .from(complianceChecksTable)
        .where(
          and(
            eq(complianceChecksTable.assetId, asset.id),
            eq(complianceChecksTable.regulationId, reg.id),
          ),
        )
        .limit(1);

      if (existing[0]) {
        const wasGap = existing[0].status === "Gap";
        if (wasGap && newStatus === "Pass") resolved++;
        if (!wasGap && newStatus === "Gap") newGaps++;

        await db
          .update(complianceChecksTable)
          .set({ status: newStatus, evaluatedAt: new Date() })
          .where(eq(complianceChecksTable.id, existing[0].id));
      } else {
        if (newStatus === "Gap") newGaps++;
        await db.insert(complianceChecksTable).values({
          assetId: asset.id,
          regulationId: reg.id,
          status: newStatus,
          evaluatedAt: new Date(),
        });
      }
      checksRun++;
    }
  }

  res.json({ checksRun, newGaps, resolved });
});

router.post("/compliance/:checkId/export", async (req, res) => {
  const checks = await db
    .select()
    .from(complianceChecksTable)
    .where(eq(complianceChecksTable.id, req.params.checkId))
    .limit(1);

  if (!checks[0]) {
    res.status(404).json({ error: "Check not found" });
    return;
  }

  const enriched = await enrichCheck(checks[0]);
  if (!enriched) {
    res.status(404).json({ error: "Data not found" });
    return;
  }

  // Get linked work order
  const workOrders = await db
    .select()
    .from(workOrdersTable)
    .where(eq(workOrdersTable.assetId, checks[0].assetId))
    .orderBy(desc(workOrdersTable.createdAt))
    .limit(1);

  // Generate gap justification via AI
  let gapJustification = enriched.gapJustification ?? "";
  if (!gapJustification && enriched.status === "Gap") {
    try {
      const genAI = getGemini();
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const prompt = `Write one factual sentence explaining why this is a compliance Gap, citing the clause code exactly. Do not add any new numbers.

Asset: ${enriched.assetTag} (${enriched.assetName})
Regulation: ${enriched.regulationCode}
Clause: ${enriched.regulationClause}
Threshold: ${enriched.thresholdParam} ≤ ${enriched.thresholdValue}
Current reading: ${enriched.thresholdParam} = ${enriched.currentValue}

Respond with ONE sentence only. End the sentence with [${enriched.regulationCode}].`;

      const result = await model.generateContent(prompt);
      gapJustification = result.response.text().trim();

      // Save justification
      await db
        .update(complianceChecksTable)
        .set({ gapJustification })
        .where(eq(complianceChecksTable.id, checks[0].id));
    } catch {
      gapJustification = `${enriched.assetTag} ${enriched.thresholdParam} reading of ${enriched.currentValue} exceeds the permitted threshold of ${enriched.thresholdValue} specified in ${enriched.regulationCode} [${enriched.regulationCode}].`;
    }
  }

  const plantCondition = `${enriched.thresholdParam}: ${enriched.currentValue} (threshold: ${enriched.thresholdValue})`;

  const evidencePackage = {
    checkId: enriched.id,
    assetTag: enriched.assetTag,
    regulationCode: enriched.regulationCode,
    clause: enriched.regulationClause,
    plantCondition,
    gapJustification: gapJustification || `Asset ${enriched.assetTag} is compliant with ${enriched.regulationCode}.`,
    linkedWorkOrderId: workOrders[0]?.id ?? null,
    exportedAt: new Date().toISOString(),
    packageJsonStr: JSON.stringify({
      generatedAt: new Date().toISOString(),
      assetTag: enriched.assetTag,
      regulation: enriched.regulationCode,
      clause: enriched.regulationClause,
      reading: { param: enriched.thresholdParam, value: enriched.currentValue, unit: enriched.thresholdParam === "temp" ? "°C" : enriched.thresholdParam === "vibration" ? "mm/s" : "m³/h" },
      threshold: enriched.thresholdValue,
      status: enriched.status,
      justification: gapJustification,
      linkedWorkOrder: workOrders[0]?.description ?? "N/A",
    }),
  };

  res.json(evidencePackage);
});

export default router;
