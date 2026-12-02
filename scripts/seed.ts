import fs from "node:fs";
import { getDb } from "../src/db/client";
import { runMigrations } from "../src/db/migrate";

if (fs.existsSync(".env")) process.loadEnvFile(".env");
if (fs.existsSync(".env.local")) process.loadEnvFile(".env.local");
import {
  appSettings,
  auditLogs,
  clubs,
  mediaPosts,
  pageViews,
  players,
  sparringListings,
  tournamentMatches,
  tournamentPlayerStats,
  tournamentPlayers,
  tournamentTeams,
  tournamentVotes,
  tournaments,
  transfers,
} from "../src/db/schema";
import { hashSecret } from "../src/lib/auth/crypto";
import { calculatePlayerValuation } from "../src/lib/domain/pricing";
import { DEFAULT_OPEN_SCHEDULE } from "../src/lib/domain/schedule";
import { SEED_CLUBS, SEED_PLAYERS } from "./seed-data";

async function seed() {
  const db = getDb();
  await runMigrations(db);
  const now = new Date();

  // 1. Clubs (4 clubs)
  await db
    .insert(clubs)
    .values(
      SEED_CLUBS.map((c) => ({
        ...c,
        nameLower: c.name.toLowerCase(),
        createdAt: now,
        updatedAt: now,
      }))
    )
    .onConflictDoNothing();

  // 2. Players (all 12 official characters, Tiers E..SS + Free Agents + 1 Pending)
  await db
    .insert(players)
    .values(
      SEED_PLAYERS.map((p) => ({
        ...p,
        nickLower: p.nick.toLowerCase(),
        active: true,
        createdAt: now,
        updatedAt: now,
      }))
    )
    .onConflictDoNothing();

  // 3. Official Transfer History Ledger (Aturan A-E exact splits)
  const orionVal = calculatePlayerValuation({
    isFreeAgent: false,
    rating: 9.2,
    starsWc: 210,
    mvpCount: 135,
    matchRanked: 320,
    juara: 2,
    runnerUp: 1,
    peringkat3: 1,
    besar4: 0,
  });
  const mocoVal = calculatePlayerValuation({
    isFreeAgent: true,
    rating: 7.8,
    starsWc: 95,
    mvpCount: 54,
    matchRanked: 165,
    juara: 0,
    runnerUp: 0,
    peringkat3: 1,
    besar4: 2,
  });

  await db
    .insert(transfers)
    .values([
      {
        id: "tr-demo-orion",
        playerId: "player-orion-ss",
        playerNick: "ORION VORTEX",
        fromClubName: "AVOID PRIME FC",
        toClubName: "TIM Z PHANTOM",
        isFreeAgent: false,
        transferValue: orionVal.transferRp,
        totalPaid: orionVal.split.totalPaid,
        playerShare: orionVal.split.player,
        managementShare: orionVal.split.management,
        adminShare: orionVal.split.admin,
        note: "Rekor transfer Tier SS musim ini.",
        createdAt: new Date(now.getTime() - 3600_000 * 6),
      },
      {
        id: "tr-demo-moco",
        playerId: "player-moco-b",
        playerNick: "MOCO VISION",
        fromClubName: "Free Agent",
        toClubName: "TIM A GARUDA",
        isFreeAgent: true,
        transferValue: mocoVal.transferRp,
        totalPaid: mocoVal.split.totalPaid,
        playerShare: mocoVal.split.player,
        managementShare: mocoVal.split.management,
        adminShare: mocoVal.split.admin,
        note: "Rekrutmen Free Agent pengatur serangan.",
        createdAt: new Date(now.getTime() - 3600_000 * 24),
      },
    ])
    .onConflictDoNothing();

  // 4. Media Posts (4 editorial & auto news)
  await db
    .insert(mediaPosts)
    .values([
      {
        id: "media-welcome",
        slug: "transfermarkt-flash-peak-resmi-dibuka",
        title: "HERE WE GO: Transfermarkt Flash Peak Resmi Dibuka!",
        category: "BERITA",
        characterKey: "maxim",
        description:
          "Pusat data market value, nilai transfer Aturan A–E, sparring board, dan turnamen 3 mode komunitas Flash Peak by LEOZEO GAMING kini resmi beroperasi.",
        isAuto: false,
        assetsJson: "[]",
        views: 42,
        createdAt: new Date(now.getTime() - 3600_000 * 48),
      },
      {
        id: "media-orion-transfer",
        slug: "here-we-go-orion-vortex-resmi-ke-tim-z-phantom",
        title: "HERE WE GO: ORION VORTEX Resmi ke TIM Z PHANTOM!",
        category: "TRANSFER PLAYER",
        characterKey: "orion",
        description:
          "Transfer terbesar bursa komunitas! Striker Tier SS ORION VORTEX resmi bergabung dengan TIM Z PHANTOM dari AVOID PRIME FC setelah kesepakatan penuh antara Manajemen Tim dan Administrasi.",
        isAuto: true,
        assetsJson: "[]",
        views: 118,
        createdAt: new Date(now.getTime() - 3600_000 * 6),
      },
      {
        id: "media-hayato-nego",
        slug: "negosiasi-dibuka-hayato-blade-dalam-pembicaraan",
        title: "NEGOSIASI DIBUKA: HAYATO BLADE Dalam Pembicaraan Transfer",
        category: "NEGOSIASI PLAYER",
        characterKey: "hayato",
        description:
          "Gelandang Tier S HAYATO BLADE resmi berstatus Negosiasi. Dua klub papan atas dikabarkan sedang berdiskusi melalui Administrasi Transfermarkt Flash Peak.",
        isAuto: true,
        assetsJson: "[]",
        views: 74,
        createdAt: new Date(now.getTime() - 3600_000 * 12),
      },
      {
        id: "media-trn-rrko",
        slug: "turnamen-flash-peak-rrko-championship-s1",
        title: "TURNAMEN BARU: Flash Peak RR-KO Championship S1",
        category: "TURNAMEN",
        characterKey: "tatsuya",
        description:
          "Empat tim elit (TIM A GARUDA, TIM Z PHANTOM, AVOID PRIME FC, TOMODAKI UNITED) bertarung di format Grup A/B menuju Semifinal dan Final. Vote Best Player favoritmu sekarang!",
        isAuto: true,
        assetsJson: "[]",
        views: 63,
        createdAt: new Date(now.getTime() - 3600_000 * 3),
      },
    ])
    .onConflictDoNothing();

  // 5. Sparring Board (3 listings)
  await db
    .insert(sparringListings)
    .values([
      {
        id: "sparring-demo-1",
        clubName: "TIM A GARUDA",
        coach: "Coach Leo",
        captainName: "Leo",
        contact1: "6281266298760",
        preferredDate: "2026-12-05",
        preferredTime: "20:00 WIB",
        format: "5v5",
        mode: "Online / Room FP",
        lineupText:
          "LEOZEO GAMING (GK), ANDREW WALL (CB), MOCO VISION (CM), KELLY SPRINT (WF), RAFAEL STRIKE (ST)",
        notes: "Cari lawan sparring kompetitif, room kami siapkan.",
        status: "Buka",
        createdAt: now,
      },
      {
        id: "sparring-demo-2",
        clubName: "TIM Z PHANTOM",
        coach: "Coach Raka",
        captainName: "Raka",
        contact1: "6281200001111",
        contact2: "6281277770001",
        preferredDate: "2026-12-06",
        preferredTime: "21:00 WIB",
        format: "5v5",
        mode: "Online + Live",
        lineupText: "ORION VORTEX (ST), TATSUYA FLASH (WF)",
        notes: "Sparring sambil live TikTok komunitas.",
        status: "Buka",
        createdAt: new Date(now.getTime() - 3600_000 * 2),
      },
      {
        id: "sparring-demo-3",
        clubName: "AVOID PRIME FC",
        coach: "Coach Dimas",
        captainName: "Dimas",
        contact1: "6281311112222",
        preferredDate: "2026-12-05",
        preferredTime: "19:30 WIB",
        format: "6v6",
        mode: "Online / Room FP",
        notes: "Slot malam ini sudah terisi penuh.",
        status: "Penuh",
        createdAt: new Date(now.getTime() - 3600_000 * 10),
      },
    ])
    .onConflictDoNothing();

  // 6. Tournaments (1 active RR-KO ready for Semifinal + 1 open Liga)
  await db
    .insert(tournaments)
    .values([
      {
        id: "trn-rrko-s1",
        name: "Flash Peak RR-KO Championship S1",
        format: "rrko",
        status: "Berlangsung",
        maxTeams: 16,
        description:
          "Turnamen unggulan format Grup A & B menuju Semifinal & Final.",
        committeeCodeHash: hashSecret("PANITIA1"),
        createdAt: new Date(now.getTime() - 3600_000 * 24),
        updatedAt: now,
      },
      {
        id: "trn-liga-s1",
        name: "Sevbar Liga Komunitas FP",
        format: "liga",
        status: "Pendaftaran",
        maxTeams: 12,
        description: "Liga Round-Robin terbuka untuk seluruh club Flash Peak.",
        committeeCodeHash: hashSecret("PANITIA2"),
        createdAt: now,
        updatedAt: now,
      },
    ])
    .onConflictDoNothing();

  await db
    .insert(tournamentTeams)
    .values([
      {
        id: "tt-1",
        tournamentId: "trn-rrko-s1",
        name: "TIM A GARUDA",
        nameLower: "tim a garuda",
        managerName: "Coach Leo",
        groupName: "Grup A",
        createdAt: now,
      },
      {
        id: "tt-2",
        tournamentId: "trn-rrko-s1",
        name: "TOMODAKI UNITED",
        nameLower: "tomodaki united",
        managerName: "Coach Reza",
        groupName: "Grup A",
        createdAt: now,
      },
      {
        id: "tt-3",
        tournamentId: "trn-rrko-s1",
        name: "TIM Z PHANTOM",
        nameLower: "tim z phantom",
        managerName: "Coach Raka",
        groupName: "Grup B",
        createdAt: now,
      },
      {
        id: "tt-4",
        tournamentId: "trn-rrko-s1",
        name: "AVOID PRIME FC",
        nameLower: "avoid prime fc",
        managerName: "Coach Dimas",
        groupName: "Grup B",
        createdAt: now,
      },
      {
        id: "tt-liga-1",
        tournamentId: "trn-liga-s1",
        name: "TIM A GARUDA",
        nameLower: "tim a garuda",
        managerName: "Coach Leo",
        createdAt: now,
      },
      {
        id: "tt-liga-2",
        tournamentId: "trn-liga-s1",
        name: "TIM Z PHANTOM",
        nameLower: "tim z phantom",
        managerName: "Coach Raka",
        createdAt: now,
      },
    ])
    .onConflictDoNothing();

  await db
    .insert(tournamentPlayers)
    .values([
      {
        id: "tp-1",
        tournamentId: "trn-rrko-s1",
        teamId: "tt-1",
        nick: "LEOZEO GAMING",
        position: "GK / CB",
        createdAt: now,
      },
      {
        id: "tp-2",
        tournamentId: "trn-rrko-s1",
        teamId: "tt-1",
        nick: "MOCO VISION",
        position: "CM",
        createdAt: now,
      },
      {
        id: "tp-3",
        tournamentId: "trn-rrko-s1",
        teamId: "tt-3",
        nick: "ORION VORTEX",
        position: "ST",
        createdAt: now,
      },
      {
        id: "tp-4",
        tournamentId: "trn-rrko-s1",
        teamId: "tt-4",
        nick: "HAYATO BLADE",
        position: "CM / WF",
        createdAt: now,
      },
      {
        id: "tp-liga-1",
        tournamentId: "trn-liga-s1",
        teamId: "tt-liga-1",
        nick: "LEOZEO GAMING",
        position: "GK / CB",
        createdAt: now,
      },
      {
        id: "tp-liga-2",
        tournamentId: "trn-liga-s1",
        teamId: "tt-liga-1",
        nick: "RAFAEL STRIKE",
        position: "ST",
        createdAt: now,
      },
      {
        id: "tp-liga-3",
        tournamentId: "trn-liga-s1",
        teamId: "tt-liga-2",
        nick: "ORION VORTEX",
        position: "ST / WF",
        createdAt: now,
      },
      {
        id: "tp-liga-4",
        tournamentId: "trn-liga-s1",
        teamId: "tt-liga-2",
        nick: "TATSUYA FLASH",
        position: "WF",
        createdAt: now,
      },
    ])
    .onConflictDoNothing();

  await db
    .insert(tournamentMatches)
    .values([
      {
        id: "tm-1",
        tournamentId: "trn-rrko-s1",
        roundOrder: 1,
        roundName: "Grup A",
        homeTeam: "TIM A GARUDA",
        awayTeam: "TOMODAKI UNITED",
        homeGoals: 3,
        awayGoals: 1,
        isBye: false,
        status: "Selesai",
        createdAt: now,
      },
      {
        id: "tm-2",
        tournamentId: "trn-rrko-s1",
        roundOrder: 1,
        roundName: "Grup B",
        homeTeam: "TIM Z PHANTOM",
        awayTeam: "AVOID PRIME FC",
        homeGoals: 2,
        awayGoals: 2,
        isBye: false,
        status: "Selesai",
        createdAt: now,
      },
    ])
    .onConflictDoNothing();

  await db
    .insert(tournamentPlayerStats)
    .values([
      {
        id: "ts-1",
        tournamentId: "trn-rrko-s1",
        matchId: "tm-1",
        playerNick: "LEOZEO GAMING",
        teamName: "TIM A GARUDA",
        goals: 1,
        assists: 1,
        saves: 9,
        createdAt: now,
      },
      {
        id: "ts-2",
        tournamentId: "trn-rrko-s1",
        matchId: "tm-1",
        playerNick: "MOCO VISION",
        teamName: "TIM A GARUDA",
        goals: 2,
        assists: 2,
        saves: 0,
        createdAt: now,
      },
      {
        id: "ts-3",
        tournamentId: "trn-rrko-s1",
        matchId: "tm-2",
        playerNick: "ORION VORTEX",
        teamName: "TIM Z PHANTOM",
        goals: 2,
        assists: 0,
        saves: 0,
        createdAt: now,
      },
      {
        id: "ts-4",
        tournamentId: "trn-rrko-s1",
        matchId: "tm-2",
        playerNick: "HAYATO BLADE",
        teamName: "AVOID PRIME FC",
        goals: 1,
        assists: 1,
        saves: 0,
        createdAt: now,
      },
    ])
    .onConflictDoNothing();

  await db
    .insert(tournamentVotes)
    .values([
      {
        id: "tv-1",
        tournamentId: "trn-rrko-s1",
        playerNick: "LEOZEO GAMING",
        teamName: "TIM A GARUDA",
        voterHash: "seed-voter-1",
        createdAt: now,
      },
      {
        id: "tv-2",
        tournamentId: "trn-rrko-s1",
        playerNick: "ORION VORTEX",
        teamName: "TIM Z PHANTOM",
        voterHash: "seed-voter-2",
        createdAt: now,
      },
      {
        id: "tv-3",
        tournamentId: "trn-rrko-s1",
        playerNick: "LEOZEO GAMING",
        teamName: "TIM A GARUDA",
        voterHash: "seed-voter-3",
        createdAt: now,
      },
    ])
    .onConflictDoNothing();

  // 7. System Settings, Initial Analytics & Audit Logs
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
    .insert(pageViews)
    .values([
      { pageKey: "home", views: 128, updatedAt: now },
      { pageKey: "ranking", views: 86, updatedAt: now },
      { pageKey: "pemain", views: 94, updatedAt: now },
      { pageKey: "media", views: 71, updatedAt: now },
    ])
    .onConflictDoNothing();

  await db
    .insert(auditLogs)
    .values([
      {
        id: "audit-seed-init",
        category: "Admin",
        actor: "System Seed",
        summary:
          "Seed awal lengkap: 4 club, 12 player (semua karakter), 2 transfer, 4 media, 3 sparring, dan 2 turnamen.",
        createdAt: now,
      },
    ])
    .onConflictDoNothing();

  console.log(
    "Full seed completed: 4 clubs, 12 players (all 12 characters), 2 transfers, 4 media posts, 3 sparring listings, 2 tournaments."
  );
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
