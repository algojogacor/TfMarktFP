import { describe, expect, it } from "vitest";
import {
  clubCreateSchema,
  mediaCreateSchema,
  playerRegistrationSchema,
  scheduleConfigSchema,
  sparringCreateSchema,
  tournamentCreateSchema,
  transferExecuteSchema,
} from "./index";

describe("Zod boundary validators", () => {
  it("accepts valid player registration and rejects invalid rating, stars, position, or contact", () => {
    const valid = playerRegistrationSchema.safeParse({
      uid: "FP-10001",
      nick: "LEOZEO GAMING",
      position: "GK / CB",
      clubId: null,
      isFreeAgent: false,
      characterKey: "maxim",
      rating: 8.0,
      starsWc: 150,
      mvpCount: 100,
      matchRanked: 250,
      totalMatch: 400,
      trophyCount: 3,
      juara: 0,
      runnerUp: 1,
      peringkat3: 0,
      besar4: 2,
      besar8: 0,
      besar16: 0,
      transferStatus: "Siap Ditransfer",
      playerContact: "0812-6629-8760",
      managerContact: "+62 812-1111-2222",
    });
    expect(valid.success).toBe(true);

    // Rating below 5.9 rejected
    expect(
      playerRegistrationSchema.safeParse({
        uid: "FP-2",
        nick: "LowRating",
        position: "ST",
        isFreeAgent: false,
        characterKey: "rafael",
        rating: 5.5,
        starsWc: 30,
      }).success
    ).toBe(false);

    // Stars below 25 rejected
    expect(
      playerRegistrationSchema.safeParse({
        uid: "FP-3",
        nick: "LowStars",
        position: "ST",
        isFreeAgent: false,
        characterKey: "rafael",
        rating: 7.5,
        starsWc: 24,
      }).success
    ).toBe(false);

    // Invalid character key rejected
    expect(
      playerRegistrationSchema.safeParse({
        uid: "FP-4",
        nick: "BadChar",
        position: "ST",
        isFreeAgent: false,
        characterKey: "naruto",
        rating: 7.5,
        starsWc: 30,
      }).success
    ).toBe(false);

    // Invalid contact (< 10 digits) rejected
    expect(
      playerRegistrationSchema.safeParse({
        uid: "FP-5",
        nick: "BadPhone",
        position: "ST",
        isFreeAgent: false,
        characterKey: "rafael",
        rating: 7.5,
        starsWc: 30,
        playerContact: "08123",
      }).success
    ).toBe(false);
  });

  it("validates club, transfer, media, sparring, schedule, and tournament payloads", () => {
    expect(
      clubCreateSchema.safeParse({
        name: "TIM A GARUDA",
        tag: "TAG",
        manager: "Coach Budi",
        contact: "081234567890",
      }).success
    ).toBe(true);

    expect(
      transferExecuteSchema.safeParse({
        playerId: "p-1",
        toClubId: "c-2",
        note: "Deal resmi",
      }).success
    ).toBe(true);

    expect(
      mediaCreateSchema.safeParse({
        title: "HERE WE GO: Leozeo ke Tim Z",
        category: "TRANSFER PLAYER",
        description: "Transfer resmi tercatat.",
        externalLink: "https://www.tiktok.com/@transfermarktflashpeak",
      }).success
    ).toBe(true);

    // Reject javascript: XSS links on media
    expect(
      mediaCreateSchema.safeParse({
        title: "XSS Test",
        category: "BERITA",
        description: "Test",
        externalLink: "javascript:alert(1)",
      }).success
    ).toBe(false);

    expect(
      sparringCreateSchema.safeParse({
        clubName: "Garuda FP",
        captainName: "Arya",
        contact1: "081266298760",
        format: "5v5",
        mode: "Online / Room FP",
      }).success
    ).toBe(true);

    expect(
      scheduleConfigSchema.safeParse({
        mode: "jadwal",
        days: [1, 3, 5],
        startDate: "2026-12-01",
        endDate: "2026-12-31",
        startTime: "16:00",
        endTime: "23:00",
      }).success
    ).toBe(true);

    expect(
      tournamentCreateSchema.safeParse({
        name: "Flash Peak Cup S1",
        format: "rrko",
        maxTeams: 16,
        committeeCode: "PANITIA2026",
      }).success
    ).toBe(true);

    expect(
      tournamentCreateSchema.safeParse({
        name: "Too Big",
        format: "liga",
        maxTeams: 101,
        committeeCode: "PANITIA2026",
      }).success
    ).toBe(false);
  });
});
