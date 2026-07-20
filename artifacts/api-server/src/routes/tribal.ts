import { Router } from "express";
import { db } from "@workspace/db";
import {
  tribalKnowledgeNotesTable,
  assetsTable,
  graphNodesTable,
  graphEdgesTable,
  activityFeedTable,
} from "@workspace/db";
import { eq, desc } from "drizzle-orm";

const router = Router();

// Regex patterns to auto-detect entity mentions
const EQUIPMENT_TAG_RE = /\d{2}-[A-Z]-\d{2,3}[A-Z]?/g;
const REGULATION_RE = /OISD-[A-Z]+-\d+|PESO-[A-Z]+-\d+|FACTORIES-ACT-[A-Z]\d+/g;

function extractEntityMentions(text: string): string[] {
  const equipment = text.match(EQUIPMENT_TAG_RE) ?? [];
  const regs = text.match(REGULATION_RE) ?? [];
  return [...new Set([...equipment, ...regs])];
}

router.get("/tribal-knowledge", async (req, res) => {
  const assetId = req.query.assetId as string | undefined;

  let notes;
  if (assetId) {
    notes = await db
      .select()
      .from(tribalKnowledgeNotesTable)
      .where(eq(tribalKnowledgeNotesTable.assetId, assetId))
      .orderBy(desc(tribalKnowledgeNotesTable.createdAt));
  } else {
    notes = await db
      .select()
      .from(tribalKnowledgeNotesTable)
      .orderBy(desc(tribalKnowledgeNotesTable.createdAt))
      .limit(50);
  }

  // Enrich with asset tags
  const assetIds = [...new Set(notes.map((n) => n.assetId))];
  const assets = assetIds.length
    ? await db
        .select()
        .from(assetsTable)
        .then((rows) => rows.filter((a) => assetIds.includes(a.id)))
    : [];
  const assetMap = new Map(assets.map((a) => [a.id, a.tag]));

  res.json(
    notes.map((n) => ({
      id: n.id,
      assetId: n.assetId,
      assetTag: assetMap.get(n.assetId) ?? "",
      author: n.authorName,
      noteText: n.noteText,
      autoLinkedEntities: (n.autoLinkedEntities as string[]) ?? [],
      graphNodeId: n.graphNodeId ?? null,
      createdAt: n.createdAt.toISOString(),
    })),
  );
});

router.post("/tribal-knowledge", async (req, res) => {
  const { assetId, author, noteText } = req.body as {
    assetId: string;
    author: string;
    noteText: string;
  };

  // Get asset for tag
  const assetRows = await db
    .select()
    .from(assetsTable)
    .where(eq(assetsTable.id, assetId))
    .limit(1);
  if (!assetRows[0]) {
    res.status(404).json({ error: "Asset not found" });
    return;
  }
  const asset = assetRows[0];

  // Auto-link entity mentions
  const autoLinkedEntities = extractEntityMentions(noteText);

  // Create a graph node for this tribal knowledge entry
  const nodeId = `history-${Date.now()}`;
  const shortNote = noteText.slice(0, 60) + (noteText.length > 60 ? "..." : "");

  await db.insert(graphNodesTable).values({
    id: nodeId,
    group: "history",
    label: `[${author}] ${shortNote}`,
    positionTop: String(300 + Math.floor(Math.random() * 200)),
    positionLeft: String(300 + Math.floor(Math.random() * 300)),
    verified: false,
  });

  // Create edge from asset node to this note
  const assetNodeExists = await db
    .select()
    .from(graphNodesTable)
    .where(eq(graphNodesTable.id, asset.tag))
    .limit(1);

  if (assetNodeExists[0]) {
    await db.insert(graphEdgesTable).values({
      sourceNodeId: asset.tag,
      targetNodeId: nodeId,
      relationType: "annotated_by",
      verified: false,
    });
  }

  // Link to mentioned entities in the graph
  for (const entityId of autoLinkedEntities) {
    const entityNode = await db
      .select()
      .from(graphNodesTable)
      .where(eq(graphNodesTable.id, entityId))
      .limit(1);
    if (entityNode[0]) {
      await db.insert(graphEdgesTable).values({
        sourceNodeId: nodeId,
        targetNodeId: entityId,
        relationType: "references",
        verified: false,
      });
    }
  }

  // Save the note
  const [note] = await db
    .insert(tribalKnowledgeNotesTable)
    .values({
      assetId,
      authorName: author,
      noteText,
      autoLinkedEntities,
      graphNodeId: nodeId,
    })
    .returning();

  // Add to activity feed
  await db.insert(activityFeedTable).values({
    type: "tribal_knowledge",
    message: `${author} added tribal knowledge to ${asset.tag}: "${noteText.slice(0, 80)}${noteText.length > 80 ? "..." : ""}"`,
    assetTag: asset.tag,
    author,
  });

  res.status(201).json({
    id: note.id,
    assetId: note.assetId,
    assetTag: asset.tag,
    author: note.authorName,
    noteText: note.noteText,
    autoLinkedEntities: (note.autoLinkedEntities as string[]) ?? [],
    graphNodeId: note.graphNodeId ?? null,
    createdAt: note.createdAt.toISOString(),
  });
});

export default router;
