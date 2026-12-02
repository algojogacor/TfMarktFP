import { unstable_cache, revalidateTag } from "next/cache";
import { after } from "next/server";
import { asc, count, desc, eq } from "drizzle-orm";
import { getReadyDb } from "@/db/ensure";
import {
  clubs,
  mediaPosts,
  players,
  sparringListings,
  tournaments,
  transfers,
} from "@/db/schema";
import {
  getPageViewCount,
  getViewAnalytics,
  incrementPageView,
} from "@/lib/services/analytics";
import { listClubsWithStats } from "@/lib/services/clubs";
import { incrementMediaPostView, listMediaPosts } from "@/lib/services/media";
import { listPlayers } from "@/lib/services/players";
import { getScheduleConfig } from "@/lib/services/schedules";
import { listSparringListings } from "@/lib/services/sparring";
import { listTournaments } from "@/lib/services/tournaments-core";

export const CACHE_TAGS = {
  home: "market-home",
  players: "market-players",
  clubs: "market-clubs",
  media: "market-media",
  sparring: "market-sparring",
  tournaments: "market-tournaments",
  schedules: "market-schedules",
  analytics: "market-analytics",
} as const;

export type CacheTag = (typeof CACHE_TAGS)[keyof typeof CACHE_TAGS];

export function revalidateMarketTags(...tags: readonly CacheTag[]): void {
  for (const tag of tags) {
    revalidateTag(tag);
  }
}

export function trackPageViewAsync(pageKey: string): void {
  after(async () => {
    try {
      const db = await getReadyDb();
      await incrementPageView(db, pageKey);
    } catch (err) {
      console.error("[analytics] failed to record page view:", pageKey, err);
    }
  });
}

export function trackMediaViewAsync(postId: string): void {
  after(async () => {
    try {
      const db = await getReadyDb();
      await incrementMediaPostView(db, postId);
    } catch (err) {
      console.error("[analytics] failed to record media view:", postId, err);
    }
  });
}

export const getCachedHomeSummary = unstable_cache(
  async () => {
    const db = await getReadyDb();
    const [
      views,
      playerCountRows,
      clubCountRows,
      sparringCountRows,
      tournamentCountRows,
      recentMedia,
      recentTransfers,
    ] = await Promise.all([
      getPageViewCount(db, "home"),
      db
        .select({ value: count() })
        .from(players)
        .where(eq(players.active, true)),
      db.select({ value: count() }).from(clubs),
      db
        .select({ value: count() })
        .from(sparringListings)
        .where(eq(sparringListings.status, "Buka")),
      db.select({ value: count() }).from(tournaments),
      db.select().from(mediaPosts).orderBy(desc(mediaPosts.createdAt)).limit(4),
      db.select().from(transfers).orderBy(desc(transfers.createdAt)).limit(4),
    ]);

    return {
      views,
      totalPlayers: playerCountRows[0]?.value ?? 0,
      totalClubs: clubCountRows[0]?.value ?? 0,
      openSparring: sparringCountRows[0]?.value ?? 0,
      totalTournaments: tournamentCountRows[0]?.value ?? 0,
      recentMedia: recentMedia.map((m) => ({
        id: m.id,
        slug: m.slug,
        category: m.category,
        title: m.title,
        description: m.description,
        views: m.views,
        createdAt: m.createdAt.getTime(),
      })),
      recentTransfers: recentTransfers.map((tr) => ({
        id: tr.id,
        playerNick: tr.playerNick,
        fromClubName: tr.fromClubName,
        toClubName: tr.toClubName,
        totalPaid: tr.totalPaid,
      })),
    };
  },
  ["home-summary-v1"],
  {
    revalidate: 30,
    tags: [
      CACHE_TAGS.home,
      CACHE_TAGS.players,
      CACHE_TAGS.clubs,
      CACHE_TAGS.media,
      CACHE_TAGS.sparring,
      CACHE_TAGS.tournaments,
    ],
  }
);

export const getCachedPublicPlayers = unstable_cache(
  async () => {
    const db = await getReadyDb();
    return listPlayers(db, { isAdmin: false, sort: "transfer" });
  },
  ["public-players-v1"],
  { revalidate: 30, tags: [CACHE_TAGS.players, CACHE_TAGS.clubs] }
);

export const getCachedPublicClubs = unstable_cache(
  async () => {
    const db = await getReadyDb();
    return listClubsWithStats(db, false);
  },
  ["public-clubs-v1"],
  { revalidate: 30, tags: [CACHE_TAGS.clubs, CACHE_TAGS.players] }
);

export const getCachedClubOptions = unstable_cache(
  async () => {
    const db = await getReadyDb();
    return db
      .select({ id: clubs.id, name: clubs.name, tag: clubs.tag })
      .from(clubs)
      .orderBy(asc(clubs.name));
  },
  ["club-options-v1"],
  { revalidate: 60, tags: [CACHE_TAGS.clubs] }
);

export const getCachedMediaPosts = unstable_cache(
  async () => {
    const db = await getReadyDb();
    return listMediaPosts(db);
  },
  ["media-posts-v1"],
  { revalidate: 30, tags: [CACHE_TAGS.media] }
);

export const getCachedSparringListings = unstable_cache(
  async () => {
    const db = await getReadyDb();
    return listSparringListings(db);
  },
  ["sparring-listings-v1"],
  { revalidate: 30, tags: [CACHE_TAGS.sparring] }
);

export const getCachedSparringSchedule = unstable_cache(
  async () => {
    const db = await getReadyDb();
    return getScheduleConfig(db, "sparring");
  },
  ["sparring-schedule-v1"],
  { revalidate: 60, tags: [CACHE_TAGS.schedules] }
);

export const getCachedTournaments = unstable_cache(
  async () => {
    const db = await getReadyDb();
    return listTournaments(db);
  },
  ["tournaments-list-v1"],
  { revalidate: 30, tags: [CACHE_TAGS.tournaments] }
);

export const getCachedViewAnalytics = unstable_cache(
  async () => {
    const db = await getReadyDb();
    return getViewAnalytics(db);
  },
  ["view-analytics-v1"],
  { revalidate: 30, tags: [CACHE_TAGS.analytics] }
);
