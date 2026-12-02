import { describe, expect, it } from "vitest";
import {
  COMMUNITY_CONTACT,
  GAME_CHARACTERS,
  PLAYER_POSITIONS,
  TRANSFER_STATUSES,
  getCharacterByKey,
  isValidPosition,
  maskContact,
  normalizeContactDigits,
  toWhatsAppUrl,
} from "./characters";

describe("characters & community metadata domain", () => {
  it("lists all 12 official Flash Peak characters with consistent asset paths", () => {
    expect(GAME_CHARACTERS).toHaveLength(12);
    const keys = GAME_CHARACTERS.map((c) => c.key);
    expect(keys).toEqual([
      "andrew",
      "ford",
      "steffie",
      "homer",
      "hayato",
      "moco",
      "kelly",
      "tatsuya",
      "rafael",
      "orion",
      "shirou",
      "maxim",
    ]);

    for (const c of GAME_CHARACTERS) {
      expect(c.faceImagePath).toBe(`/assets/characters/${c.key}-face.webp`);
      expect(c.cardImagePath).toBe(`/assets/characters/${c.key}-card.webp`);
      expect(c.modelPath).toBe(`/assets/3d/characters/${c.key}.glb`);
    }
  });

  it("looks up characters case-insensitively and returns null for unknown keys", () => {
    expect(getCharacterByKey("Andrew")?.primaryPosition).toBe("CB");
    expect(getCharacterByKey("maxim")?.primaryPosition).toBe("GK");
    expect(getCharacterByKey("tatsuya")?.primaryPosition).toBe("WF");
    expect(getCharacterByKey("unknown")).toBeNull();
  });

  it("validates single and multi-positions and transfer statuses", () => {
    expect(PLAYER_POSITIONS).toHaveLength(10);
    expect(isValidPosition("GK")).toBe(true);
    expect(isValidPosition("GK / CB")).toBe(true);
    expect(isValidPosition("CB / WF")).toBe(true);
    expect(isValidPosition("MID")).toBe(false);
    expect(TRANSFER_STATUSES).toEqual([
      "Siap Ditransfer",
      "Tidak Dijual",
      "Negosiasi",
    ]);
  });

  it("normalizes and validates 10-15 digit phone contacts", () => {
    expect(normalizeContactDigits("+62 812-6629-8760")).toBe("6281266298760");
    expect(normalizeContactDigits("0812 6629 8760")).toBe("081266298760");
    expect(() => normalizeContactDigits("08123")).toThrow(RangeError);
    expect(() => normalizeContactDigits("1234567890123456")).toThrow(
      RangeError
    );
  });

  it("masks private phone numbers for non-admin visitors", () => {
    expect(maskContact("081266298760")).toBe("081****60");
    expect(maskContact("+62 812-6629-8760")).toBe("628****60");
    expect(maskContact("")).toBe("-");
    expect(maskContact(null)).toBe("-");
    expect(maskContact(undefined)).toBe("-");
  });

  it("builds valid WhatsApp deep links converting leading 0 to 62", () => {
    expect(toWhatsAppUrl("0812-6629-8760")).toBe("https://wa.me/6281266298760");
    expect(toWhatsAppUrl("+62 812-6629-8760", "Halo Admin")).toBe(
      "https://wa.me/6281266298760?text=Halo%20Admin"
    );
  });

  it("preserves confirmed official community contact constants", () => {
    expect(COMMUNITY_CONTACT.adminWhatsappDigits).toBe("6281266298760");
    expect(COMMUNITY_CONTACT.tiktokHandle).toBe("@transfermarktflashpeak");
    expect(COMMUNITY_CONTACT.qrisNmid).toBe("ID1025468163841");
  });
});
