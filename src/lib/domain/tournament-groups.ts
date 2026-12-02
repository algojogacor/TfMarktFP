import {
  generateCupRoundOne,
  nextPowerOfTwo,
  resolveKnockoutLoser,
  resolveKnockoutWinner,
} from "./tournament-knockout";
import {
  calculateStandings,
  generateRoundRobinFixtures,
} from "./tournament-league";
import {
  MAX_GROUP_SIZE,
  MIN_GROUP_SIZE,
  validateTeamList,
  type CupMatchDraft,
  type GroupAssignment,
  type MatchDraft,
  type MatchResultInput,
} from "./tournament-types";

export function groupLabelFromIndex(index: number): string {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  if (index < letters.length) {
    return `Grup ${letters[index]}`;
  }
  return `Grup ${index + 1}`;
}

export function assignBalancedGroups(
  teams: readonly string[],
  groupSize = 4,
  options: {
    readonly fixedGroupCount?: number;
    readonly shuffle?: boolean;
  } = {}
): GroupAssignment[] {
  const validTeams = validateTeamList(teams, 4);
  const safeSize = Math.min(
    MAX_GROUP_SIZE,
    Math.max(MIN_GROUP_SIZE, Math.floor(groupSize))
  );
  const ordered = [...validTeams];
  if (options.shuffle) {
    for (let i = ordered.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = ordered[i]!;
      ordered[i] = ordered[j]!;
      ordered[j] = tmp;
    }
  }

  const maxGroups = Math.floor(ordered.length / 2);
  const desiredGroups =
    options.fixedGroupCount ??
    Math.max(2, Math.round(ordered.length / safeSize));
  const groupCount = Math.min(maxGroups, Math.max(2, desiredGroups));

  const buckets: string[][] = Array.from({ length: groupCount }, () => []);
  for (let i = 0; i < ordered.length; i += 1) {
    buckets[i % groupCount]!.push(ordered[i]!);
  }

  return buckets.map((bucket, idx) => ({
    groupName: groupLabelFromIndex(idx),
    teams: bucket,
  }));
}

export function generateCupGroupFixtures(
  groups: readonly GroupAssignment[],
  options: { readonly doubleLeg?: boolean } = {}
): MatchDraft[] {
  if (groups.length < 2) {
    throw new RangeError("CUP sistem grup membutuhkan minimal 2 grup.");
  }
  const matches: MatchDraft[] = [];
  for (const g of groups) {
    if (g.teams.length < 2) {
      throw new RangeError(
        `${g.groupName} minimal harus memiliki 2 tim sebelum membuat jadwal.`
      );
    }
    matches.push(
      ...generateRoundRobinFixtures(g.teams, g.groupName, {
        doubleLeg: options.doubleLeg,
        stage: "group",
      })
    );
  }
  return matches;
}

export function seedCupKnockoutFromGroups(
  groups: readonly GroupAssignment[],
  groupMatches: readonly MatchResultInput[],
  qualifiersPerGroup = 2
): CupMatchDraft[] {
  if (groups.length < 2) {
    throw new RangeError("Minimal 2 grup diperlukan untuk babak gugur.");
  }
  const relevantMatches = groupMatches.filter((m) =>
    groups.some((g) => g.groupName === m.roundName)
  );
  if (relevantMatches.length === 0) {
    throw new RangeError("Jadwal fase grup belum dibuat.");
  }
  if (relevantMatches.some((m) => m.status !== "Selesai")) {
    throw new RangeError(
      "Selesaikan seluruh laga fase grup sebelum membuat babak gugur."
    );
  }

  const groupRankings = groups.map((g) => {
    const gMatches = relevantMatches.filter((m) => m.roundName === g.groupName);
    const standings = calculateStandings(g.teams, gMatches);
    if (standings.length < qualifiersPerGroup) {
      throw new RangeError(
        `${g.groupName} minimal membutuhkan ${qualifiersPerGroup} tim.`
      );
    }
    return standings.slice(0, qualifiersPerGroup);
  });

  const winners = groupRankings.map((r) => r[0]!);
  const runnersUp = groupRankings.map((r) => r[1]!);
  const qualifiersCount = winners.length + runnersUp.length;
  const bracketSize = nextPowerOfTwo(qualifiersCount);
  const byeCount = bracketSize - qualifiersCount;

  const winnerEntries = winners.map((row, groupIdx) => ({ row, groupIdx }));
  const sortedByStrength = [...winnerEntries].sort(
    (a, b) =>
      b.row.points - a.row.points ||
      b.row.goalDiff - a.row.goalDiff ||
      b.row.goalsFor - a.row.goalsFor ||
      a.groupIdx - b.groupIdx
  );

  const byeWinners = sortedByStrength.slice(0, byeCount);
  const byeSet = new Set(byeWinners.map((e) => e.row.team));
  const remainingWinners = winnerEntries
    .filter((e) => !byeSet.has(e.row.team))
    .map((e) => e.row.team);

  // Rotate runners-up by 1 group so teams from the same group avoid meeting in R1.
  const rotatedRunners = runnersUp.map(
    (_, idx) => runnersUp[(idx + 1) % runnersUp.length]!.team
  );

  const orderedPool: string[] = byeWinners.map((e) => e.row.team);
  const maxPairs = Math.max(remainingWinners.length, rotatedRunners.length);
  for (let i = 0; i < maxPairs; i += 1) {
    if (remainingWinners[i]) orderedPool.push(remainingWinners[i]!);
    if (rotatedRunners[i]) orderedPool.push(rotatedRunners[i]!);
  }

  return generateCupRoundOne(orderedPool);
}

export function generateRrkoGroupFixtures(
  teams: readonly string[],
  options: { readonly doubleLeg?: boolean; readonly shuffle?: boolean } = {}
): {
  readonly groupA: string[];
  readonly groupB: string[];
  readonly matches: MatchDraft[];
} {
  const validTeams = validateTeamList(teams, 4);
  const ordered = [...validTeams];
  if (options.shuffle) {
    for (let i = ordered.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = ordered[i]!;
      ordered[i] = ordered[j]!;
      ordered[j] = tmp;
    }
  }
  const splitIndex = Math.ceil(ordered.length / 2);
  const groupA = ordered.slice(0, splitIndex);
  const groupB = ordered.slice(splitIndex);

  return {
    groupA,
    groupB,
    matches: [
      ...generateRoundRobinFixtures(groupA, "Grup A", {
        doubleLeg: options.doubleLeg,
        stage: "group",
      }),
      ...generateRoundRobinFixtures(groupB, "Grup B", {
        doubleLeg: options.doubleLeg,
        stage: "group",
      }),
    ],
  };
}

export function seedRrkoSemifinals(
  groupATeams: readonly string[],
  groupBTeams: readonly string[],
  groupMatches: readonly MatchResultInput[],
  options: { readonly doubleLeg?: boolean } = {}
): CupMatchDraft[] {
  const groupAMatches = groupMatches.filter((m) => m.roundName === "Grup A");
  const groupBMatches = groupMatches.filter((m) => m.roundName === "Grup B");
  const legMultiplier = options.doubleLeg ? 2 : 1;
  const expectedA =
    ((groupATeams.length * (groupATeams.length - 1)) / 2) * legMultiplier;
  const expectedB =
    ((groupBTeams.length * (groupBTeams.length - 1)) / 2) * legMultiplier;

  if (groupAMatches.length < expectedA || groupBMatches.length < expectedB) {
    throw new RangeError(
      "Seluruh laga Grup A dan Grup B harus lengkap sebelum membuat Semifinal."
    );
  }
  if (
    groupAMatches.some((m) => m.status !== "Selesai") ||
    groupBMatches.some((m) => m.status !== "Selesai")
  ) {
    throw new RangeError(
      "Selesaikan seluruh laga Grup A dan Grup B sebelum membuat Semifinal."
    );
  }

  const standingsA = calculateStandings(groupATeams, groupAMatches);
  const standingsB = calculateStandings(groupBTeams, groupBMatches);
  const a1 = standingsA[0]?.team;
  const a2 = standingsA[1]?.team;
  const b1 = standingsB[0]?.team;
  const b2 = standingsB[1]?.team;

  if (!a1 || !a2 || !b1 || !b2) {
    throw new RangeError(
      "Masing-masing grup minimal harus memiliki 2 tim untuk Semifinal."
    );
  }

  return [
    {
      roundName: "Semifinal",
      stage: "knockout",
      matchday: 1,
      homeTeam: a1,
      awayTeam: b2,
      status: "Jadwal",
      isBye: false,
      winner: null,
    },
    {
      roundName: "Semifinal",
      stage: "knockout",
      matchday: 1,
      homeTeam: b1,
      awayTeam: a2,
      status: "Jadwal",
      isBye: false,
      winner: null,
    },
  ];
}

export function seedRrkoFinal(
  semifinalMatches: readonly MatchResultInput[]
): CupMatchDraft {
  if (semifinalMatches.length !== 2) {
    throw new RangeError(
      "RR-KO membutuhkan tepat 2 laga Semifinal untuk menentukan Final."
    );
  }
  const [sf1, sf2] = semifinalMatches;
  if (!sf1 || !sf2) {
    throw new RangeError("Laga Semifinal tidak lengkap.");
  }

  return {
    roundName: "Final",
    stage: "final",
    matchday: 1,
    homeTeam: resolveKnockoutWinner(sf1),
    awayTeam: resolveKnockoutWinner(sf2),
    status: "Jadwal",
    isBye: false,
    winner: null,
  };
}

export function seedRrkoFinals(
  semifinalMatches: readonly MatchResultInput[],
  options: { readonly thirdPlaceMatch?: boolean } = {}
): CupMatchDraft[] {
  const finalMatch = seedRrkoFinal(semifinalMatches);
  if (!options.thirdPlaceMatch) {
    return [finalMatch];
  }
  const loser1 = resolveKnockoutLoser(semifinalMatches[0]!);
  const loser2 = resolveKnockoutLoser(semifinalMatches[1]!);
  if (!loser1 || !loser2) {
    return [finalMatch];
  }
  return [
    {
      roundName: "Perebutan Juara 3",
      stage: "third_place",
      matchday: 1,
      homeTeam: loser1,
      awayTeam: loser2,
      status: "Jadwal",
      isBye: false,
      winner: null,
    },
    finalMatch,
  ];
}
