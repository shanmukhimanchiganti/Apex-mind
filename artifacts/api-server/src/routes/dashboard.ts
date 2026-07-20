import { Router } from "express";
import { db } from "@workspace/db";
import {
  assetsTable,
  complianceChecksTable,
  activityFeedTable,
  documentsTable,
  graphNodesTable,
  tribalKnowledgeNotesTable,
} from "@workspace/db";
import { count, desc } from "drizzle-orm";

const router = Router();

router.get("/dashboard/summary", async (req, res) => {
  const [assetRows, compRows, activityRows] = await Promise.all([
    db.select().from(assetsTable),
    db.select().from(complianceChecksTable),
    db.select({ count: count() }).from(activityFeedTable),
  ]);

  const criticalAssets = assetRows.filter((a) => a.status === "Critical").length;
  const warningAssets = assetRows.filter((a) => a.status === "Warning").length;
  const normalAssets = assetRows.filter((a) => a.status === "Normal").length;
  const gapCount = compRows.filter((c) => c.status === "Gap").length;

  // Uptime: based on normal/warning/critical proportions
  const uptimePct =
    assetRows.length > 0
      ? Math.round(
          ((normalAssets + warningAssets * 0.5) / assetRows.length) * 100 * 10,
        ) / 10
      : 100;

  const [docCountRow] = await db.select({ count: count() }).from(documentsTable);
  const [nodeCountRow] = await db.select({ count: count() }).from(graphNodesTable);
  const [tribalCountRow] = await db.select({ count: count() }).from(tribalKnowledgeNotesTable);

  res.json({
    plantUptimePercent: uptimePct,
    documentsIngested: docCountRow?.count ?? 0,
    registeredTags: assetRows.length,
    activeComplianceGaps: gapCount,
    criticalAssets,
    warningAssets,
    normalAssets,
    graphNodeCount: nodeCountRow?.count ?? 0,
    tribalNotesCount: tribalCountRow?.count ?? 0,
  });
});

router.get("/dashboard/uptime-trend", async (_req, res) => {
  // Generate 30-day synthetic uptime trend based on assets
  const assets = await db.select().from(assetsTable);
  const base = Date.now();
  const trend = Array.from({ length: 30 }, (_, i) => {
    const date = new Date(base - (29 - i) * 86400000);
    const critPct = assets.filter((a) => a.status === "Critical").length / Math.max(assets.length, 1);
    const uptime = Math.max(78, Math.min(99.9, 95 - critPct * 10 + (Math.sin(i * 0.4) * 3)));
    return {
      date: date.toISOString().split("T")[0],
      uptime: Math.round(uptime * 10) / 10,
      incidents: critPct > 0.15 ? Math.floor(Math.random() * 3 + 1) : 0,
    };
  });
  res.json(trend);
});

router.get("/dashboard/activity-feed", async (_req, res) => {
  const rows = await db
    .select()
    .from(activityFeedTable)
    .orderBy(desc(activityFeedTable.createdAt))
    .limit(20);

  res.json(
    rows.map((r) => ({
      id: r.id,
      type: r.type,
      message: r.message,
      assetTag: r.assetTag ?? null,
      author: r.author ?? null,
      createdAt: r.createdAt.toISOString(),
    })),
  );
});

export default router;
