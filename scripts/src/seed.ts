import { db } from "@workspace/db";
import {
  usersTable,
  assetsTable,
  documentsTable,
  documentEntitiesTable,
  graphNodesTable,
  graphEdgesTable,
  workOrdersTable,
  maintenanceRecordsTable,
  inspectionsTable,
  incidentsTable,
  complianceRegulationsTable,
  complianceChecksTable,
  tribalKnowledgeNotesTable,
  conversationsTable,
  conversationMessagesTable,
  citationsTable,
  notificationsTable,
  agentTraceLogsTable,
  benchmarkQuestionsTable,
  activityFeedTable,
} from "@workspace/db";
import { sql } from "drizzle-orm";

async function seed() {
  console.log("🌱 Seeding APEX-Mind database...");

  // Check if already seeded
  const existing = await db.select().from(assetsTable).limit(1);
  if (existing.length > 0) {
    console.log("✅ Database already seeded, skipping.");
    return;
  }

  // ─── Users ────────────────────────────────────────────────────────────────
  console.log("  → Users...");
  const userSeed = [
    { name: "S. Rao", email: "s.rao@plant.com", role: "technician" as const },
    { name: "A. Mehta", email: "a.mehta@plant.com", role: "engineer" as const },
    { name: "R. Iyer", email: "r.iyer@plant.com", role: "auditor" as const },
    { name: "P. Nair", email: "p.nair@plant.com", role: "admin" as const },
    { name: "K. Singh", email: "k.singh@plant.com", role: "technician" as const },
    { name: "V. Sharma", email: "v.sharma@plant.com", role: "engineer" as const },
    { name: "D. Patel", email: "d.patel@plant.com", role: "technician" as const },
    { name: "M. Kumar", email: "m.kumar@plant.com", role: "engineer" as const },
    { name: "N. Gupta", email: "n.gupta@plant.com", role: "auditor" as const },
    { name: "T. Reddy", email: "t.reddy@plant.com", role: "technician" as const },
    { name: "J. Das", email: "j.das@plant.com", role: "engineer" as const },
    { name: "B. Verma", email: "b.verma@plant.com", role: "technician" as const },
    { name: "C. Pillai", email: "c.pillai@plant.com", role: "engineer" as const },
    { name: "H. Joshi", email: "h.joshi@plant.com", role: "auditor" as const },
    { name: "F. Khan", email: "f.khan@plant.com", role: "technician" as const },
  ];
  const users = await db.insert(usersTable).values(userSeed).returning();
  console.log(`    ✓ ${users.length} users`);

  // ─── Assets ───────────────────────────────────────────────────────────────
  console.log("  → Assets...");
  const assetSeed = [
    { tag: "21-P-101B", name: "High-Pressure Centrifugal Hydrocarbon Pump", unitLocation: "Unit 3 - Hydrocracker Zone", status: "Warning" as const, currentTemp: "168", currentVibration: "4.2", currentFlow: "142", maxFlow: "150", riskScore: "72" },
    { tag: "21-P-102A", name: "Boiler Feedwater Pump", unitLocation: "Unit 3 - Utilities", status: "Normal" as const, currentTemp: "125", currentVibration: "2.1", currentFlow: "88", maxFlow: "120", riskScore: "18" },
    { tag: "21-V-02", name: "Feed Surge Vessel", unitLocation: "Unit 3 - Upstream", status: "Normal" as const, currentTemp: "142", currentVibration: "0.4", currentFlow: "0", maxFlow: "0", riskScore: "12" },
    { tag: "21-V-07", name: "Flash Drum", unitLocation: "Unit 3 - Separation", status: "Normal" as const, currentTemp: "155", currentVibration: "0.6", currentFlow: "0", maxFlow: "0", riskScore: "25" },
    { tag: "21-C-05", name: "Recycle Gas Compressor", unitLocation: "Unit 3 - Compression", status: "Critical" as const, currentTemp: "178", currentVibration: "6.8", currentFlow: "210", maxFlow: "220", riskScore: "91" },
    { tag: "21-C-08", name: "Air Compressor (Utility)", unitLocation: "Unit 3 - Utilities", status: "Normal" as const, currentTemp: "118", currentVibration: "1.8", currentFlow: "95", maxFlow: "140", riskScore: "15" },
    { tag: "21-E-11", name: "Feed/Effluent Heat Exchanger", unitLocation: "Unit 3 - Heat Transfer", status: "Warning" as const, currentTemp: "172", currentVibration: "0.8", currentFlow: "0", maxFlow: "0", riskScore: "58" },
    { tag: "21-E-14", name: "Air Cooler Bank", unitLocation: "Unit 3 - Heat Transfer", status: "Normal" as const, currentTemp: "98", currentVibration: "1.2", currentFlow: "0", maxFlow: "0", riskScore: "22" },
    { tag: "21-T-03", name: "Fractionation Tower", unitLocation: "Unit 3 - Separation", status: "Normal" as const, currentTemp: "165", currentVibration: "0.3", currentFlow: "0", maxFlow: "0", riskScore: "30" },
    { tag: "21-R-01", name: "Hydrocracker Reactor", unitLocation: "Unit 3 - Reaction", status: "Warning" as const, currentTemp: "174", currentVibration: "0.9", currentFlow: "0", maxFlow: "0", riskScore: "61" },
    { tag: "21-F-02", name: "Fired Heater", unitLocation: "Unit 3 - Heating", status: "Normal" as const, currentTemp: "188", currentVibration: "1.1", currentFlow: "0", maxFlow: "0", riskScore: "42" },
    { tag: "21-K-06", name: "Turbine-Driven Blower", unitLocation: "Unit 3 - Air Systems", status: "Normal" as const, currentTemp: "135", currentVibration: "2.8", currentFlow: "185", maxFlow: "200", riskScore: "28" },
    { tag: "21-P-103C", name: "Product Transfer Pump", unitLocation: "Unit 3 - Transfer", status: "Normal" as const, currentTemp: "88", currentVibration: "1.5", currentFlow: "62", maxFlow: "80", riskScore: "10" },
    { tag: "21-P-104A", name: "Reflux Pump", unitLocation: "Unit 3 - Fractionation", status: "Normal" as const, currentTemp: "102", currentVibration: "2.0", currentFlow: "45", maxFlow: "55", riskScore: "14" },
    { tag: "21-V-12", name: "Reflux Drum", unitLocation: "Unit 3 - Separation", status: "Normal" as const, currentTemp: "78", currentVibration: "0.2", currentFlow: "0", maxFlow: "0", riskScore: "8" },
    { tag: "21-E-18", name: "Reboiler", unitLocation: "Unit 3 - Heat Transfer", status: "Warning" as const, currentTemp: "176", currentVibration: "0.7", currentFlow: "0", maxFlow: "0", riskScore: "55" },
    { tag: "21-C-09", name: "Makeup Hydrogen Compressor", unitLocation: "Unit 3 - Compression", status: "Normal" as const, currentTemp: "148", currentVibration: "3.2", currentFlow: "72", maxFlow: "90", riskScore: "35" },
    { tag: "21-P-107B", name: "Quench Oil Pump", unitLocation: "Unit 3 - Quench", status: "Normal" as const, currentTemp: "115", currentVibration: "1.9", currentFlow: "38", maxFlow: "50", riskScore: "19" },
    { tag: "21-V-15", name: "Hot High Pressure Separator", unitLocation: "Unit 3 - Separation", status: "Warning" as const, currentTemp: "169", currentVibration: "0.5", currentFlow: "0", maxFlow: "0", riskScore: "48" },
    { tag: "21-F-06", name: "Charge Heater", unitLocation: "Unit 3 - Heating", status: "Normal" as const, currentTemp: "181", currentVibration: "0.8", currentFlow: "0", maxFlow: "0", riskScore: "38" },
  ];
  const assets = await db.insert(assetsTable).values(assetSeed).returning();
  console.log(`    ✓ ${assets.length} assets`);

  // ─── Documents ────────────────────────────────────────────────────────────
  console.log("  → Documents...");
  const docSeed = [
    ...Array.from({ length: 12 }, (_, i) => ({
      filename: `PID-${String(i + 1).padStart(2, "0")}-REV${i % 3 + 2}.pdf`,
      docType: "PID" as const,
      ocrConfidence: String(0.88 + (i % 5) * 0.02),
      rawText: `P&ID Drawing Rev${i % 3 + 2} for Unit 3 Hydrocracker. Equipment: 21-P-101B, 21-C-05, 21-V-02. OISD-STD-189 applies. Vibration limit 4.5 mm/s. Temperature operating range 120-180°C. Flow rates nominal 150 m³/h. Pressure relief settings per PESO-REG-22.`,
    })),
    { filename: "OEM-PUMP-MANUAL.pdf", docType: "Manual" as const, ocrConfidence: "0.97", rawText: "OEM Centrifugal Pump Manual. Max operating temperature 180°C. Vibration alarm at 4.5 mm/s, trip at 7.0 mm/s. Mechanical seal type: elastomer (standard). For temperatures above 165°C, Viton seals recommended. Bearing replacement interval: 18 months or 8000 hours. Alignment tolerance: 0.05mm." },
    { filename: "OEM-COMPRESSOR-MANUAL.pdf", docType: "Manual" as const, ocrConfidence: "0.96", rawText: "Recycle Gas Compressor OEM Manual. Max casing temperature 185°C. Vibration limit: alarm 5.5 mm/s, trip 7.5 mm/s. Seal gas pressure must be maintained 0.5 bar above process. Lube oil temperature 45-65°C. Interstage cooling required above 160°C outlet." },
    { filename: "OEM-EXCHANGER-MANUAL.pdf", docType: "Manual" as const, ocrConfidence: "0.95", rawText: "Shell and Tube Heat Exchanger Manual. Tube side design pressure 25 bar. Shell side design temperature 220°C. Fouling factor 0.0002 m²K/W. Cleaning recommended when pressure drop exceeds 1.5x design. Hydrotesting every 5 years at 1.5x design pressure." },
    { filename: "OEM-VESSEL-MANUAL.pdf", docType: "Manual" as const, ocrConfidence: "0.94", rawText: "Pressure Vessel Operations Manual. ASME Section VIII compliant. Design pressure 45 bar. Relief valve set pressure 42 bar. Vessel inspection interval: external annually, internal every 5 years. Thickness monitoring points marked per drawing 21-V-02-TML-01." },
    ...Array.from({ length: 12 }, (_, i) => ({
      filename: `SHIFT-LOG-${String(i + 1).padStart(2, "0")}${String(i * 3 + 17).padStart(2, "0")}.pdf`,
      docType: "MaintenanceLog" as const,
      ocrConfidence: String(0.72 + (i % 6) * 0.03),
      rawText: `Shift Log Entry ${i + 1}. Operator: ${["S. Rao", "K. Singh", "D. Patel", "F. Khan", "B. Verma", "T. Reddy"][i % 6]}. Asset 21-P-101B vibration reading ${(3.8 + i * 0.2).toFixed(1)} mm/s. Temperature ${158 + i * 2}°C. OISD-STD-189 threshold noted. Elastomer ring condition checked. Recommend Viton upgrade above 165°C.`,
    })),
    { filename: "OISD-STD-189.pdf", docType: "RegulationStandard" as const, ocrConfidence: "0.99", rawText: "OISD Standard 189: Safety Requirements for Rotary Equipment. Clause 4.1: Vibration monitoring mandatory for all centrifugal pumps above 75kW. Clause 4.2.1: Vibration alarm setpoint ≤ 4.5 mm/s RMS. Clause 4.2.2: Trip setpoint ≤ 7.0 mm/s RMS. Clause 5.1: Monthly vibration surveys. Clause 6: Maintenance intervals not to exceed 8000 hours." },
    { filename: "OISD-STD-105.pdf", docType: "RegulationStandard" as const, ocrConfidence: "0.99", rawText: "OISD Standard 105: Storage and Handling of Hydrocarbons. Clause 6.1: Maximum operating temperature for standard elastomer seals 180°C. Clause 6.2: Viton seals required above 165°C continuous service. Clause 7: Pressure relief devices tested every 180 days. Clause 8.1: All flanges rated for operating conditions." },
    { filename: "PESO-REG-22.pdf", docType: "RegulationStandard" as const, ocrConfidence: "0.98", rawText: "PESO Regulation 22: Compressed Gas and Pressure Equipment Safety. Section 7.3: Pressure relief valve inspection and testing every 180 days. Section 8: All pressure vessels above 1 bar to be inspected annually. Section 9.1: Hot work permit required for all cutting, welding near hydrocarbon systems." },
    { filename: "FACTORIES-ACT-S87.pdf", docType: "RegulationStandard" as const, ocrConfidence: "0.99", rawText: "Factories Act Section 87: Periodic examination of high pressure plant. Sub-section 87(1): All high pressure equipment to be examined by competent person at intervals not exceeding 90 days. Sub-section 87(2): Records to be maintained for 3 years. Sub-section 87(3): Defects to be reported within 24 hours." },
    { filename: "FACTORIES-ACT-S92.pdf", docType: "RegulationStandard" as const, ocrConfidence: "0.99", rawText: "Factories Act Section 92: Safety Officers and Competency. Section 92(1): Safety officer required for plants with more than 500 workers. Section 92(2): Annual competency assessment for maintenance personnel on high-hazard equipment. Section 92(3): Training records maintained for 5 years." },
    ...Array.from({ length: 8 }, (_, i) => ({
      filename: `WO-2026-${String(i + 1).padStart(4, "0")}.pdf`,
      docType: "WorkOrder" as const,
      ocrConfidence: String(0.91 + (i % 4) * 0.02),
      rawText: `Work Order ${i + 1}. Asset: ${["21-P-101B", "21-C-05", "21-E-11", "21-R-01"][i % 4]}. Activity: ${["Mechanical seal replacement", "Vibration analysis", "Bearing regreasing", "Gasket change-out", "Alignment correction", "Thermography scan", "Relief valve testing", "Lube oil change"][i]}. Assigned to: ${["S. Rao", "K. Singh", "M. Kumar", "J. Das"][i % 4]}. Status: ${i % 3 === 0 ? "Closed" : "Open"}.`,
    })),
  ];
  const documents = await db.insert(documentsTable).values(docSeed).returning();
  console.log(`    ✓ ${documents.length} documents`);

  // ─── Document Entities ────────────────────────────────────────────────────
  console.log("  → Document entities...");
  const entitySeed = [];
  for (let i = 0; i < Math.min(15, documents.length); i++) {
    const doc = documents[i];
    entitySeed.push(
      { documentId: doc.id, entityType: "Equipment" as const, label: assets[i % assets.length].tag, bboxTop: "8", bboxLeft: "5", bboxW: "18", bboxH: "5", confidence: "0.94" },
      { documentId: doc.id, entityType: "Parameter" as const, label: `Temp: ${158 + i * 2}°C`, bboxTop: "22", bboxLeft: "12", bboxW: "20", bboxH: "5", confidence: "0.87" },
      { documentId: doc.id, entityType: "Regulation" as const, label: "OISD-STD-189 Cl.4.2.1", bboxTop: "38", bboxLeft: "8", bboxW: "28", bboxH: "5", confidence: "0.96" },
    );
  }
  await db.insert(documentEntitiesTable).values(entitySeed);
  console.log(`    ✓ ${entitySeed.length} entities`);

  // ─── Graph Nodes ──────────────────────────────────────────────────────────
  console.log("  → Graph nodes & edges...");
  const graphNodeSeed = [
    // Equipment nodes (one per asset)
    ...assets.map((a, i) => ({
      id: a.tag,
      group: "equipment" as const,
      label: `${a.tag}: ${a.name}`,
      positionTop: String(80 + (i % 5) * 130),
      positionLeft: String(80 + Math.floor(i / 5) * 250),
      verified: i % 3 !== 0,
    })),
    // Regulation nodes
    { id: "OISD-STD-189", group: "regulation" as const, label: "OISD-STD-189: Rotary Equipment Safety", positionTop: "50", positionLeft: "900", verified: true },
    { id: "OISD-STD-105", group: "regulation" as const, label: "OISD-STD-105: Hydrocarbon Handling", positionTop: "200", positionLeft: "900", verified: true },
    { id: "PESO-REG-22", group: "regulation" as const, label: "PESO-REG-22: Pressure Equipment", positionTop: "350", positionLeft: "900", verified: true },
    { id: "FACTORIES-ACT-S87", group: "regulation" as const, label: "Factories Act S87: High-Pressure Inspection", positionTop: "500", positionLeft: "900", verified: true },
    { id: "FACTORIES-ACT-S92", group: "regulation" as const, label: "Factories Act S92: Competency", positionTop: "650", positionLeft: "900", verified: true },
    // Document nodes (subset)
    ...documents.slice(0, 8).map((d, i) => ({
      id: d.id,
      group: "document" as const,
      label: d.filename,
      positionTop: String(100 + i * 90),
      positionLeft: "600",
      verified: i % 2 === 0,
    })),
  ];
  await db.insert(graphNodesTable).values(graphNodeSeed);

  // Graph edges
  const graphEdgeSeed = [
    // Equipment → Regulation (critical assets)
    { sourceNodeId: "21-P-101B", targetNodeId: "OISD-STD-189", relationType: "governed_by", verified: true },
    { sourceNodeId: "21-P-101B", targetNodeId: "OISD-STD-105", relationType: "governed_by", verified: true },
    { sourceNodeId: "21-C-05", targetNodeId: "OISD-STD-189", relationType: "governed_by", verified: true },
    { sourceNodeId: "21-C-05", targetNodeId: "FACTORIES-ACT-S87", relationType: "governed_by", verified: false },
    { sourceNodeId: "21-R-01", targetNodeId: "OISD-STD-105", relationType: "governed_by", verified: true },
    { sourceNodeId: "21-E-11", targetNodeId: "PESO-REG-22", relationType: "governed_by", verified: false },
    { sourceNodeId: "21-V-02", targetNodeId: "FACTORIES-ACT-S87", relationType: "governed_by", verified: true },
    { sourceNodeId: "21-P-102A", targetNodeId: "OISD-STD-189", relationType: "governed_by", verified: false },
    { sourceNodeId: "21-E-18", targetNodeId: "OISD-STD-105", relationType: "governed_by", verified: true },
    // Equipment → Document
    ...documents.slice(0, 6).map((d, i) => ({
      sourceNodeId: assets[i % assets.length].tag,
      targetNodeId: d.id,
      relationType: "documented_in",
      verified: i % 2 === 0,
    })),
  ];
  await db.insert(graphEdgesTable).values(graphEdgeSeed);
  console.log(`    ✓ ${graphNodeSeed.length} nodes, ${graphEdgeSeed.length} edges`);

  // ─── Work Orders ──────────────────────────────────────────────────────────
  console.log("  → Work orders...");
  const woSeed = [
    { assetId: assets[0].id, author: "S. Rao", description: "Vibration analysis and bearing inspection — readings at 4.2 mm/s, approaching OISD-STD-189 limit", status: "open" as const },
    { assetId: assets[4].id, author: "K. Singh", description: "Emergency shutdown investigation — compressor trip on high vibration 6.8 mm/s, OISD-STD-189 exceeded", status: "open" as const },
    { assetId: assets[6].id, author: "M. Kumar", description: "Heat exchanger fouling removal — pressure drop 2.1x design value, efficiency reduced by 15%", status: "open" as const },
    { assetId: assets[0].id, author: "D. Patel", description: "Mechanical seal replacement — elastomer rings degraded above 165°C per OEM recommendation", status: "closed" as const },
    { assetId: assets[9].id, author: "J. Das", description: "Reactor bed temperature survey — thermal imaging of bed profile to identify hot spots", status: "open" as const },
    { assetId: assets[10].id, author: "A. Mehta", description: "Fired heater tube inspection — visual and UT thickness measurement of radiant section tubes", status: "closed" as const },
    { assetId: assets[4].id, author: "V. Sharma", description: "Seal gas pressure calibration — interstage seal gas differential verified against specification", status: "closed" as const },
    { assetId: assets[16].id, author: "C. Pillai", description: "Makeup hydrogen compressor overhaul — 8000-hour interval service per OEM manual", status: "open" as const },
    { assetId: assets[1].id, author: "S. Rao", description: "BFW pump vibration baseline — quarterly survey for OISD-STD-189 compliance", status: "closed" as const },
    { assetId: assets[15].id, author: "B. Verma", description: "Reboiler tube plugging — 12% tube pluggage, evaluation for retubing vs replacement", status: "open" as const },
  ];
  await db.insert(workOrdersTable).values(woSeed);
  console.log(`    ✓ ${woSeed.length} work orders`);

  // ─── Maintenance Records ──────────────────────────────────────────────────
  console.log("  → Maintenance records...");
  const techNames = ["S. Rao", "K. Singh", "D. Patel", "F. Khan", "B. Verma", "T. Reddy", "A. Mehta", "M. Kumar"];
  const activities = [
    "Replaced mechanical seal elastomer rings",
    "Bearing regreasing — SKF LGHP2 grease applied",
    "Vibration analysis — portable analyser, spectrum recorded",
    "Alignment correction — laser alignment within 0.05mm tolerance",
    "Gasket change-out — spiral wound graphite gaskets replaced",
    "Thermography scan — no hotspots detected",
    "Relief valve testing — lift pressure verified at set point",
    "Lube oil analysis — sample sent to lab, viscosity 46 cSt",
    "Impeller clearance adjustment — clearance set to 0.3mm",
    "Coupling inspection — flexible element wear within limits",
    "Filter element replacement — differential pressure 0.8 bar",
    "Suction strainer cleaning — 12% flow restriction removed",
  ];
  const maintSeed = [];
  for (let i = 0; i < 100; i++) {
    const asset = assets[i % assets.length];
    const monthsAgo = Math.floor(i / 5);
    const date = new Date();
    date.setMonth(date.getMonth() - monthsAgo);
    date.setDate(date.getDate() - (i % 28));
    maintSeed.push({
      assetId: asset.id,
      recordDate: date.toISOString().split("T")[0],
      activity: activities[i % activities.length],
      technician: techNames[i % techNames.length],
    });
  }
  await db.insert(maintenanceRecordsTable).values(maintSeed);
  console.log(`    ✓ ${maintSeed.length} maintenance records`);

  // ─── Inspections ──────────────────────────────────────────────────────────
  console.log("  → Inspections...");
  const inspSeed = [];
  for (let i = 0; i < 30; i++) {
    const asset = assets[i % assets.length];
    const daysAgo = i * 4;
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);
    const isFail = [0, 4, 9, 14, 19, 24].includes(i);
    inspSeed.push({
      assetId: asset.id,
      inspectionDate: date.toISOString().split("T")[0],
      inspector: ["A. Mehta", "R. Iyer", "H. Joshi", "N. Gupta"][i % 4],
      result: isFail ? "Fail" as const : "Pass" as const,
      notes: isFail
        ? `${asset.tag} failed inspection — ${["Vibration scan overdue by 7 days", "Temperature reading above normal range", "Seal leak detected at inspection", "Bearing noise reported by operator", "Pressure drop exceeds acceptable limit", "Thermal imaging shows hotspot"][Math.floor(i / 4) % 6]}`
        : `${asset.tag} passed periodic inspection — all parameters within OISD-STD-189 limits`,
    });
  }
  await db.insert(inspectionsTable).values(inspSeed);
  console.log(`    ✓ ${inspSeed.length} inspections`);

  // ─── Incidents ────────────────────────────────────────────────────────────
  console.log("  → Incidents...");
  const incidentSeed = [
    { assetId: assets[4].id, description: "High vibration trip on recycle gas compressor — 6.8 mm/s exceeded trip setpoint 7.0 mm/s", severity: "critical" as const },
    { assetId: assets[0].id, description: "Process leak at pump mechanical seal — minor hydrocarbon release, contained", severity: "high" as const },
    { assetId: assets[6].id, description: "Heat exchanger tube rupture — loss of containment, emergency isolation", severity: "critical" as const },
    { assetId: assets[9].id, description: "Reactor bed temperature excursion — hotspot detected during thermal survey", severity: "high" as const },
    { assetId: assets[10].id, description: "Fired heater tube burnout — furnace shutdown, tube replacement required", severity: "critical" as const },
    { assetId: assets[15].id, description: "Reboiler tube corrosion — wall thickness below minimum, unit isolated", severity: "high" as const },
    { assetId: assets[3].id, description: "Flash drum relief valve lift — pressure spike during upstream upset", severity: "medium" as const },
    { assetId: assets[1].id, description: "BFW pump bearing failure — vibration spike to 5.2 mm/s before isolation", severity: "medium" as const },
    { assetId: assets[11].id, description: "Turbine blower seal gas loss — process gas detected in seal area, isolated", severity: "medium" as const },
    { assetId: assets[2].id, description: "Feed surge vessel pressure indicator failure — false high reading", severity: "low" as const },
    { assetId: assets[5].id, description: "Air compressor inter-cooler fouling — efficiency drop 8%, cleaned and returned", severity: "low" as const },
    { assetId: assets[4].id, description: "Compressor lube oil temperature high alarm — cooler fouled, cleaned", severity: "medium" as const },
    { assetId: assets[16].id, description: "Makeup H2 compressor unplanned stop — electrical fault, power restored", severity: "medium" as const },
    { assetId: assets[0].id, description: "Pump coupling failure — elastomeric element disintegrated", severity: "high" as const },
    { assetId: assets[8].id, description: "Fractionation tower tray flooding — feed composition upset", severity: "medium" as const },
    { assetId: assets[14].id, description: "Reflux drum level sensor malfunction — false low level, pump ran dry", severity: "low" as const },
    { assetId: assets[19].id, description: "Charge heater coil hotspot — local overheating at one tube", severity: "medium" as const },
    { assetId: assets[18].id, description: "Hot high-pressure separator corrosion — corrosion probe reading elevated", severity: "low" as const },
    { assetId: assets[7].id, description: "Air cooler fan blade erosion — vibration increase, fan balanced", severity: "low" as const },
    { assetId: assets[12].id, description: "Product pump seal flush line blockage — overheating, isolated", severity: "medium" as const },
  ];
  await db.insert(incidentsTable).values(incidentSeed);
  console.log(`    ✓ ${incidentSeed.length} incidents`);

  // ─── Compliance Regulations ───────────────────────────────────────────────
  console.log("  → Compliance regulations...");
  const regSeed = [
    { code: "OISD-STD-189-4.2.1", clause: "Vibration alarm setpoint for centrifugal equipment ≤ 4.5 mm/s RMS", thresholdParam: "vibration", thresholdValue: "4.5", intervalDays: 30, governingBody: "OISD" },
    { code: "OISD-STD-105-6.1", clause: "Maximum operating temperature for standard elastomer seals 180°C", thresholdParam: "temp", thresholdValue: "180", intervalDays: 90, governingBody: "OISD" },
    { code: "PESO-REG-22-7.3", clause: "Pressure relief valve inspection interval ≤ 180 days", thresholdParam: "temp", thresholdValue: "175", intervalDays: 180, governingBody: "PESO" },
    { code: "FACTORIES-ACT-S87-1", clause: "High-pressure equipment examination interval ≤ 90 days", thresholdParam: "vibration", thresholdValue: "5.0", intervalDays: 90, governingBody: "Factories Act" },
    { code: "OISD-STD-189-4.2.2", clause: "Vibration trip setpoint ≤ 7.0 mm/s RMS — mandatory emergency shutdown", thresholdParam: "vibration", thresholdValue: "7.0", intervalDays: null, governingBody: "OISD" },
  ];
  const regs = await db.insert(complianceRegulationsTable).values(regSeed).returning();
  console.log(`    ✓ ${regs.length} regulations`);

  // ─── Compliance Checks ────────────────────────────────────────────────────
  console.log("  → Compliance checks...");
  const checkSeed = [];
  for (const reg of regs) {
    for (const asset of assets.slice(0, 10)) {
      let currentValue = 0;
      if (reg.thresholdParam === "vibration") currentValue = parseFloat(asset.currentVibration);
      else if (reg.thresholdParam === "temp") currentValue = parseFloat(asset.currentTemp);

      const threshold = parseFloat(reg.thresholdValue);
      const isGap = currentValue > threshold;

      checkSeed.push({
        assetId: asset.id,
        regulationId: reg.id,
        status: isGap ? "Gap" as const : "Pass" as const,
        gapJustification: isGap
          ? `${asset.tag} ${reg.thresholdParam} reading of ${currentValue} exceeds the permitted threshold of ${threshold} specified in ${reg.code} [${reg.code}].`
          : null,
        evaluatedAt: new Date(),
      });
    }
  }
  await db.insert(complianceChecksTable).values(checkSeed);
  console.log(`    ✓ ${checkSeed.length} compliance checks`);

  // ─── Tribal Knowledge Notes ───────────────────────────────────────────────
  console.log("  → Tribal knowledge notes...");
  const tribalSeed = [
    { assetId: assets[0].id, authorName: "S. Rao", noteText: "Elastomer rings degrade faster above 165°C — swap to Viton spec early. Seen 3 seal failures in 18 months on this pump above that threshold.", autoLinkedEntities: ["21-P-101B", "OISD-STD-105"], graphNodeId: null },
    { assetId: assets[4].id, authorName: "A. Mehta", noteText: "21-C-05 tends to develop vibration issues after extended turndown operation below 60% capacity. Always balance rotor after return to full load.", autoLinkedEntities: ["21-C-05", "OISD-STD-189"], graphNodeId: null },
    { assetId: assets[6].id, authorName: "M. Kumar", noteText: "21-E-11 fouling rate doubles when crude blend exceeds 15% naphthenic crudes. Increase cleaning frequency during heavy crude campaigns.", autoLinkedEntities: ["21-E-11"], graphNodeId: null },
    { assetId: assets[9].id, authorName: "J. Das", noteText: "Reactor bed temperature distribution shifts toward north side during summer months due to ambient radiation on the vessel. Increase thermocouple scan frequency June-September.", autoLinkedEntities: ["21-R-01"], graphNodeId: null },
    { assetId: assets[0].id, authorName: "D. Patel", noteText: "Pump impeller wear accelerates significantly when feed contains >0.3% solids. Monitor differential head trend — drop of 5% indicates wear.", autoLinkedEntities: ["21-P-101B"], graphNodeId: null },
    { assetId: assets[4].id, authorName: "K. Singh", noteText: "The compressor always shows a sharp vibration spike at exactly 2800 RPM — rotor resonance at that speed. Keep operating above 2950 or below 2650 RPM.", autoLinkedEntities: ["21-C-05", "OISD-STD-189"], graphNodeId: null },
    { assetId: assets[15].id, authorName: "V. Sharma", noteText: "Reboiler 21-E-18 tube pluggage accelerates if reboil ratio drops below 1.8. Tower stability issue causes localized high heat flux that erodes tube ends.", autoLinkedEntities: ["21-E-18"], graphNodeId: null },
    { assetId: assets[10].id, authorName: "B. Verma", noteText: "Fired heater 21-F-02 pilot burner is notoriously difficult to ignite in cold weather below 12°C. Pre-warm pilot gas line for 5 minutes before attempting ignition.", autoLinkedEntities: ["21-F-02"], graphNodeId: null },
    { assetId: assets[16].id, authorName: "C. Pillai", noteText: "Makeup H2 compressor piston rings last 60% of rated life when H2 purity drops below 99.5%. Source gas purity must be checked before extended operation.", autoLinkedEntities: ["21-C-09"], graphNodeId: null },
    { assetId: assets[8].id, authorName: "T. Reddy", noteText: "Fractionation tower 21-T-03 product quality degrades before any pressure indicator shows upset. Tray temperature profile is the leading indicator — watch trays 8 and 12.", autoLinkedEntities: ["21-T-03"], graphNodeId: null },
  ];

  // Create graph nodes for each tribal note
  const tribalGraphNodes = tribalSeed.map((n, i) => ({
    id: `history-seed-${i + 1}`,
    group: "history" as const,
    label: `[${n.authorName}] ${n.noteText.slice(0, 55)}...`,
    positionTop: String(100 + i * 70),
    positionLeft: String(1150 + (i % 2) * 180),
    verified: false,
  }));
  await db.insert(graphNodesTable).values(tribalGraphNodes);

  // Create edges
  const tribalEdges = tribalSeed.map((n, i) => ({
    sourceNodeId: n.assetId.startsWith("history") ? n.assetId : assets.find((a) => a.id === n.assetId)?.tag ?? n.assetId,
    targetNodeId: `history-seed-${i + 1}`,
    relationType: "annotated_by",
    verified: false,
  })).filter((e) => {
    const src = assets.find((a) => a.id === tribalSeed[parseInt(e.targetNodeId.split("-")[2]) - 1].assetId);
    return !!src;
  });

  // Fix source node IDs
  const fixedTribalEdges = tribalSeed.map((n, i) => {
    const asset = assets.find((a) => a.id === n.assetId);
    return {
      sourceNodeId: asset?.tag ?? n.assetId,
      targetNodeId: `history-seed-${i + 1}`,
      relationType: "annotated_by",
      verified: false,
    };
  });

  await db.insert(graphEdgesTable).values(fixedTribalEdges);

  const insertedNotes = await db.insert(tribalKnowledgeNotesTable).values(
    tribalSeed.map((n, i) => ({ ...n, graphNodeId: `history-seed-${i + 1}` }))
  ).returning();
  console.log(`    ✓ ${insertedNotes.length} tribal knowledge notes`);

  // ─── Benchmark Questions ──────────────────────────────────────────────────
  console.log("  → Benchmark questions...");
  const bqSeed = [
    { question: "What is the maintenance safety protocol for 21-P-101B under OISD standards?", category: "Compliance" },
    { question: "What is the vibration alarm limit for centrifugal pumps under OISD-STD-189?", category: "Regulatory" },
    { question: "At what temperature should elastomer seals be upgraded to Viton spec?", category: "Maintenance" },
    { question: "What are the inspection intervals for high-pressure equipment under the Factories Act?", category: "Regulatory" },
    { question: "What is the current risk status of asset 21-C-05?", category: "Risk" },
    { question: "Which assets currently have compliance gaps?", category: "Compliance" },
    { question: "What work orders are open for the Hydrocracker Zone?", category: "Operations" },
    { question: "What is the relief valve testing interval under PESO-REG-22?", category: "Regulatory" },
  ];
  await db.insert(benchmarkQuestionsTable).values(bqSeed);
  console.log(`    ✓ ${bqSeed.length} benchmark questions`);

  // ─── Activity Feed ────────────────────────────────────────────────────────
  console.log("  → Activity feed...");
  const feedSeed = [
    { type: "tribal_knowledge" as const, message: "S. Rao added tribal knowledge to 21-P-101B: Elastomer rings degrade faster above 165°C — swap to Viton spec early", assetTag: "21-P-101B", author: "S. Rao" },
    { type: "compliance_gap" as const, message: "OISD-STD-189 gap detected on 21-C-05 — vibration 6.8 mm/s exceeds threshold 4.5 mm/s", assetTag: "21-C-05", author: null },
    { type: "risk_alert" as const, message: "21-C-05 risk score escalated to 91/100 — worsening trend detected", assetTag: "21-C-05", author: null },
    { type: "extraction_complete" as const, message: "Entity extraction completed for OISD-STD-189.pdf — 3 entities extracted, confidence 0.99", assetTag: null, author: null },
    { type: "tribal_knowledge" as const, message: "A. Mehta added tribal knowledge to 21-C-05: Vibration spikes at 2800 RPM resonance — keep outside 2650-2950 RPM band", assetTag: "21-C-05", author: "A. Mehta" },
    { type: "work_order" as const, message: "Work order created for 21-E-11: Heat exchanger fouling removal — pressure drop 2.1x design", assetTag: "21-E-11", author: "M. Kumar" },
    { type: "compliance_gap" as const, message: "OISD-STD-105 gap detected on 21-P-101B — temperature 168°C approaching 180°C limit", assetTag: "21-P-101B", author: null },
    { type: "extraction_complete" as const, message: "Entity extraction completed for SHIFT-LOG-0117.pdf — 3 entities extracted, confidence 0.75", assetTag: null, author: null },
    { type: "tribal_knowledge" as const, message: "D. Patel added tribal knowledge to 21-P-101B: Impeller wear accelerates with >0.3% solids in feed", assetTag: "21-P-101B", author: "D. Patel" },
    { type: "risk_alert" as const, message: "21-R-01 risk score increased to 61/100 — temperature at 174°C, monitor closely", assetTag: "21-R-01", author: null },
  ];
  await db.insert(activityFeedTable).values(feedSeed);
  console.log(`    ✓ ${feedSeed.length} activity feed entries`);

  // ─── Notifications ────────────────────────────────────────────────────────
  console.log("  → Notifications...");
  const notifSeed = [
    { type: "risk_alert" as const, message: "21-C-05 now exceeds OISD-STD-189 vibration threshold — immediate inspection required", read: false },
    { type: "compliance_gap" as const, message: "21-C-05 fails OISD-STD-189-4.2.1: vibration 6.8 mm/s > 4.5 mm/s threshold", read: false },
    { type: "compliance_gap" as const, message: "21-P-101B temperature approaching OISD-STD-105-6.1 limit (168°C vs 180°C)", read: false },
    { type: "risk_alert" as const, message: "21-E-11 fouling rate increase — heat transfer efficiency down 15%", read: true },
    { type: "extraction_review" as const, message: "2 entities from SHIFT-LOG-0117.pdf require human review (confidence < 0.6)", read: false },
    { type: "compliance_gap" as const, message: "21-E-18 temperature reading 176°C — within 4°C of OISD-STD-105 limit", read: true },
    { type: "risk_alert" as const, message: "21-R-01 risk score 61/100 — worsening trend based on temperature slope", read: false },
  ];
  await db.insert(notificationsTable).values(notifSeed);
  console.log(`    ✓ ${notifSeed.length} notifications`);

  console.log("\n✅ APEX-Mind seeding complete!");
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("❌ Seed failed:", err);
    process.exit(1);
  });
