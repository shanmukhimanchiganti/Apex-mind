import { Router } from "express";
import { db } from "@workspace/db";
import {
  assetsTable,
  maintenanceRecordsTable,
  incidentsTable,
  tribalKnowledgeNotesTable,
  workOrdersTable,
  inspectionsTable,
} from "@workspace/db";
import { eq, desc } from "drizzle-orm";

const router = Router();

router.get("/assets", async (_req, res) => {
  const rows = await db.select().from(assetsTable).orderBy(assetsTable.tag);
  res.json(
    rows.map((a) => ({
      id: a.id,
      tag: a.tag,
      name: a.name,
      unitLocation: a.unitLocation,
      status: a.status,
      currentTemp: parseFloat(a.currentTemp),
      currentVibration: parseFloat(a.currentVibration),
      currentFlow: parseFloat(a.currentFlow),
      maxFlow: parseFloat(a.maxFlow),
      riskScore: parseFloat(a.riskScore),
      createdAt: a.createdAt.toISOString(),
    })),
  );
});

router.get("/assets/:id", async (req, res) => {
  const rows = await db
    .select()
    .from(assetsTable)
    .where(eq(assetsTable.id, req.params.id))
    .limit(1);
  if (!rows[0]) {
    res.status(404).json({ error: "Asset not found" });
    return;
  }
  const a = rows[0];

  const [maint, incidents, notes] = await Promise.all([
    db
      .select()
      .from(maintenanceRecordsTable)
      .where(eq(maintenanceRecordsTable.assetId, a.id))
      .orderBy(desc(maintenanceRecordsTable.recordDate))
      .limit(5),
    db
      .select()
      .from(incidentsTable)
      .where(eq(incidentsTable.assetId, a.id))
      .orderBy(desc(incidentsTable.occurredAt))
      .limit(5),
    db
      .select()
      .from(tribalKnowledgeNotesTable)
      .where(eq(tribalKnowledgeNotesTable.assetId, a.id))
      .orderBy(desc(tribalKnowledgeNotesTable.createdAt))
      .limit(5),
  ]);

  res.json({
    id: a.id,
    tag: a.tag,
    name: a.name,
    unitLocation: a.unitLocation,
    status: a.status,
    currentTemp: parseFloat(a.currentTemp),
    currentVibration: parseFloat(a.currentVibration),
    currentFlow: parseFloat(a.currentFlow),
    maxFlow: parseFloat(a.maxFlow),
    riskScore: parseFloat(a.riskScore),
    createdAt: a.createdAt.toISOString(),
    recentMaintenanceRecords: maint.map((m) => ({
      id: m.id,
      assetId: m.assetId,
      recordDate: m.recordDate,
      activity: m.activity,
      technician: m.technician,
    })),
    recentIncidents: incidents.map((i) => ({
      id: i.id,
      assetId: i.assetId,
      description: i.description,
      severity: i.severity,
      occurredAt: i.occurredAt.toISOString(),
    })),
    tribalNotes: notes.map((n) => ({
      id: n.id,
      assetId: n.assetId,
      assetTag: a.tag,
      author: n.authorName,
      noteText: n.noteText,
      autoLinkedEntities: (n.autoLinkedEntities as string[]) ?? [],
      graphNodeId: n.graphNodeId ?? null,
      createdAt: n.createdAt.toISOString(),
    })),
  });
});

router.get("/assets/:id/maintenance-records", async (req, res) => {
  const rows = await db
    .select()
    .from(maintenanceRecordsTable)
    .where(eq(maintenanceRecordsTable.assetId, req.params.id))
    .orderBy(desc(maintenanceRecordsTable.recordDate));
  res.json(
    rows.map((m) => ({
      id: m.id,
      assetId: m.assetId,
      recordDate: m.recordDate,
      activity: m.activity,
      technician: m.technician,
    })),
  );
});

router.get("/assets/:id/work-orders", async (req, res) => {
  const rows = await db
    .select()
    .from(workOrdersTable)
    .where(eq(workOrdersTable.assetId, req.params.id))
    .orderBy(desc(workOrdersTable.createdAt));
  res.json(
    rows.map((w) => ({
      id: w.id,
      assetId: w.assetId,
      author: w.author,
      description: w.description,
      status: w.status,
      createdAt: w.createdAt.toISOString(),
    })),
  );
});

router.get("/assets/:id/inspections", async (req, res) => {
  const rows = await db
    .select()
    .from(inspectionsTable)
    .where(eq(inspectionsTable.assetId, req.params.id))
    .orderBy(desc(inspectionsTable.inspectionDate));
  res.json(
    rows.map((i) => ({
      id: i.id,
      assetId: i.assetId,
      inspectionDate: i.inspectionDate,
      inspector: i.inspector,
      result: i.result,
      notes: i.notes,
    })),
  );
});

export default router;
