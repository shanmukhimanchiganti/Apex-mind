import { Router } from "express";
import { db } from "@workspace/db";
import { graphNodesTable, graphEdgesTable } from "@workspace/db";
import { eq, count, desc, sql } from "drizzle-orm";

const router = Router();

router.get("/graph", async (req, res) => {
  const groupsFilter = req.query.groups as string | undefined;
  const allowedGroups = groupsFilter
    ? groupsFilter.split(",").map((g) => g.trim())
    : null;

  let nodesQuery = db.select().from(graphNodesTable);
  const allNodes = await nodesQuery;
  const filteredNodes = allowedGroups
    ? allNodes.filter((n) => allowedGroups.includes(n.group))
    : allNodes;

  const nodeIds = new Set(filteredNodes.map((n) => n.id));
  const allEdges = await db.select().from(graphEdgesTable);
  const filteredEdges = allEdges.filter(
    (e) => nodeIds.has(e.sourceNodeId) && nodeIds.has(e.targetNodeId),
  );

  res.json({
    nodes: filteredNodes.map((n) => ({
      id: n.id,
      group: n.group,
      label: n.label,
      positionTop: parseFloat(n.positionTop),
      positionLeft: parseFloat(n.positionLeft),
      verified: n.verified,
    })),
    edges: filteredEdges.map((e) => ({
      id: e.id,
      source: e.sourceNodeId,
      target: e.targetNodeId,
      relationType: e.relationType,
      verified: e.verified,
    })),
  });
});

router.get("/graph/nodes/:nodeId/neighbors", async (req, res) => {
  const { nodeId } = req.params;

  const allEdges = await db.select().from(graphEdgesTable);
  const neighborEdges = allEdges.filter(
    (e) => e.sourceNodeId === nodeId || e.targetNodeId === nodeId,
  );

  const neighborIds = new Set<string>([nodeId]);
  for (const e of neighborEdges) {
    neighborIds.add(e.sourceNodeId);
    neighborIds.add(e.targetNodeId);
  }

  const allNodes = await db.select().from(graphNodesTable);
  const neighborNodes = allNodes.filter((n) => neighborIds.has(n.id));

  res.json({
    nodes: neighborNodes.map((n) => ({
      id: n.id,
      group: n.group,
      label: n.label,
      positionTop: parseFloat(n.positionTop),
      positionLeft: parseFloat(n.positionLeft),
      verified: n.verified,
    })),
    edges: neighborEdges.map((e) => ({
      id: e.id,
      source: e.sourceNodeId,
      target: e.targetNodeId,
      relationType: e.relationType,
      verified: e.verified,
    })),
  });
});

router.post("/graph/nodes/:nodeId/verify", async (req, res) => {
  const { nodeId } = req.params;

  await db
    .update(graphEdgesTable)
    .set({ verified: true })
    .where(eq(graphEdgesTable.sourceNodeId, nodeId));

  await db
    .update(graphNodesTable)
    .set({ verified: true })
    .where(eq(graphNodesTable.id, nodeId));

  const rows = await db
    .select()
    .from(graphNodesTable)
    .where(eq(graphNodesTable.id, nodeId))
    .limit(1);

  const n = rows[0];
  if (!n) {
    res.status(404).json({ error: "Node not found" });
    return;
  }

  res.json({
    id: n.id,
    group: n.group,
    label: n.label,
    positionTop: parseFloat(n.positionTop),
    positionLeft: parseFloat(n.positionLeft),
    verified: n.verified,
  });
});

router.get("/graph/stats", async (_req, res) => {
  const allNodes = await db.select().from(graphNodesTable);
  const allEdges = await db.select().from(graphEdgesTable);

  const groupCounts = {
    equipment: 0,
    document: 0,
    regulation: 0,
    history: 0,
  };
  for (const n of allNodes) {
    if (n.group in groupCounts) {
      groupCounts[n.group as keyof typeof groupCounts]++;
    }
  }

  // Weekly growth sparkline (last 8 weeks, simulated from current counts)
  const base = allNodes.length;
  const weeklyGrowth = Array.from({ length: 8 }, (_, i) => ({
    week: `W${i + 1}`,
    nodes: Math.max(5, Math.round(base * (0.4 + (i / 7) * 0.6))),
  }));

  res.json({
    totalNodes: allNodes.length,
    totalEdges: allEdges.length,
    equipmentNodes: groupCounts.equipment,
    documentNodes: groupCounts.document,
    regulationNodes: groupCounts.regulation,
    historyNodes: groupCounts.history,
    weeklyGrowth,
  });
});

export default router;
