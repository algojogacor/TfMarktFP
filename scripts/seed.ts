import { eq } from "drizzle-orm";
import { getDb } from "../src/db/client";
import { runMigrations } from "../src/db/migrate";
import {
  appSettings,
  auditLogs,
  clubs,
  mediaPosts,
  players,
  sparringListings,
} from "../src/db/schema";
import { DEFAULT_OPEN_SCHEDULE } from "../src/lib/domain/schedule";
import { hashSecret } from "../src/lib/auth/crypto";

async function seed() {
  const db = getDb();
  await runMigrations(db);
  const now = new Date();

  const existingClub = await db
    .select()
    .from(clubs)
    .where(eq(clubs.nameLower, "tim a garuda"))
    .limit(1);

  const clubAId = existingClub[0]?.id ?? "club-tim-a";
  if (existingClub.length === 0) {
    await db.insert(clubs).values([
      {
        id: "club-tim-a",
        name: "TIM A GARUDA",
        nameLower: "tim a garuda",
        tag: "TAG",
        manager: "Coach Leo",
        contact: "6281266298760",
        city: "Jakarta",
        description: "Klub komunitas Flash Peak papan atas.",
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "club-tim-z",
        name: "TIM Z PHANTOM",
        nameLower: "tim z phantom",
        tag: "TZP",
        manager: "Coach Raka",
        contact: "6281200001111",
        city: "Bandung",
        description: "Klub kompetitif spesialis turnamen 5v5.",
        createdAt: now,
        updatedAt: now,
      },
    ]);
  }

  const existingPlayer = await db
    .select()
    .from(players)
    .where(eq(players.nickLower, "leozeo gaming"))
    .limit(1);

  if (existingPlayer.length === 0) {
    await db.insert(players).values([
      {
        id: "player-leozeo",
        uid: "FP-10001",
        nick: "LEOZEO GAMING",
        nickLower: "leozeo gaming",
        position: "GK / CB",
        clubId: clubAId,
        isFreeAgent: false,
        characterKey: "maxim",
        rating: 8.0,
        starsWc: 150,
        mvpCount: 100,
        matchRanked: 250,
        totalMatch: 380,
        trophyCount: 3,
        juara: 0,
        runnerUp: 1,
        peringkat3: 0,
        besar4: 2,
        achievementText:
          "Runner Up Tur Sevbar FP, 4 Besar Tur Tomodaki, 4 Besar Tur Apex Master",
        transferStatus: "Siap Ditransfer",
        tiktok: "@transfermarktflashpeak",
        playerContact: "6281266298760",
        managerContact: "6281266298760",
        verified: true,
        active: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "player-rafael-fa",
        uid: "FP-10002",
        nick: "RAFAEL STRIKE",
        nickLower: "rafael strike",
        position: "ST",
        clubId: null,
        isFreeAgent: true,
        characterKey: "rafael",
        rating: 7.6,
        starsWc: 64,
        mvpCount: 42,
        matchRanked: 140,
        totalMatch: 210,
        trophyCount: 1,
        juara: 1,
        runnerUp: 0,
        peringkat3: 1,
        besar4: 1,
        transferStatus: "Siap Ditransfer",
        playerContact: "6281234567890",
        verified: true,
        active: true,
        createdAt: now,
        updatedAt: now,
      },
    ]);
  }

  await db
    .insert(appSettings)
    .values([
      {
        key: "schedule_sparring",
        valueJson: JSON.stringify(DEFAULT_OPEN_SCHEDULE),
        updatedAt: now,
      },
      {
        key: "schedule_transfer",
        valueJson: JSON.stringify(DEFAULT_OPEN_SCHEDULE),
        updatedAt: now,
      },
      {
        key: "master_committee_code_hash",
        valueJson: JSON.stringify({ hash: hashSecret("FPEAK2026") }),
        updatedAt: now,
      },
    ])
    .onConflictDoNothing();

  await db
    .insert(mediaPosts)
    .values({
      id: "media-welcome",
      slug: "transfermarkt-flash-peak-resmi-dibuka",
      title: "HERE WE GO: Transfermarkt Flash Peak Resmi Dibuka!",
      category: "BERITA",
      characterKey: "maxim",
      description:
        "Pusat data market value, nilai transfer, sparring board, dan turnamen komunitas Flash Peak by LEOZEO GAMING kini aktif dengan Aturan A–E resmi.",
      isAuto: false,
      assetsJson: "[]",
      views: 1,
      createdAt: now,
    })
    .onConflictDoNothing();

  await db
    .insert(sparringListings)
    .values({
      id: "sparring-demo-1",
      clubName: "TIM A GARUDA",
      coach: "Coach Leo",
      captainName: "Leo",
      contact1: "6281266298760",
      preferredTime: "20:00 WIB",
      format: "5v5",
      mode: "Online / Room FP",
      lineupText:
        "Maxim (GK), Andrew (CB), Homer (CM), Kelly (WF), Rafael (ST)",
      notes: "Cari lawan sparring santai tapi serius, room kita siapin.",
      status: "Buka",
      createdAt: now,
    })
    .onConflictDoNothing();

  await db
    .insert(auditLogs)
    .values({
      id: "audit-seed-init",
      category: "Admin",
      actor: "System Seed",
      summary: "Inisialisasi data demo lokal Transfermarkt Flash Peak.",
      createdAt: now,
    })
    .onConflictDoNothing();

  console.log("Dev seed completed cleanly.");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
