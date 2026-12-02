export const SINGLE_POSITIONS = ["GK", "CB", "CM", "WF", "ST"] as const;
export type SinglePosition = (typeof SINGLE_POSITIONS)[number];

export const PLAYER_POSITIONS = [
  "GK",
  "CB",
  "CM",
  "WF",
  "ST",
  "GK / CB",
  "CB / CM",
  "CM / WF",
  "WF / ST",
  "CB / WF",
] as const;
export type PlayerPosition = (typeof PLAYER_POSITIONS)[number];

export const TRANSFER_STATUSES = [
  "Siap Ditransfer",
  "Tidak Dijual",
  "Negosiasi",
] as const;
export type TransferStatus = (typeof TRANSFER_STATUSES)[number];

export const CHARACTER_KEYS = [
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
] as const;
export type CharacterKey = (typeof CHARACTER_KEYS)[number];

export interface GameCharacter {
  readonly key: CharacterKey;
  readonly name: string;
  readonly primaryPosition: SinglePosition;
  readonly gameId: number | null;
  readonly faceImagePath: string;
  readonly cardImagePath: string;
  readonly modelPath: string;
}

function buildCharacter(
  key: CharacterKey,
  name: string,
  primaryPosition: SinglePosition,
  gameId: number | null
): GameCharacter {
  return {
    key,
    name,
    primaryPosition,
    gameId,
    faceImagePath: `/assets/characters/${key}-face.webp`,
    cardImagePath: `/assets/characters/${key}-card.webp`,
    modelPath: `/assets/3d/characters/${key}.glb`,
  };
}

export const GAME_CHARACTERS: readonly GameCharacter[] = [
  buildCharacter("andrew", "Andrew", "CB", 1003),
  buildCharacter("ford", "Ford", "CB", 1009),
  buildCharacter("steffie", "Steffie", "CB", 1012),
  buildCharacter("homer", "Homer", "CM", 1010),
  buildCharacter("hayato", "Hayato", "CM", 1002),
  buildCharacter("moco", "Moco", "CM", 1008),
  buildCharacter("kelly", "Kelly", "WF", 1004),
  buildCharacter("tatsuya", "Tatsuya", "WF", 1013),
  buildCharacter("rafael", "Rafael", "ST", 1007),
  buildCharacter("orion", "Orion", "ST", 1001),
  buildCharacter("shirou", "Shirou", "ST", 1006),
  buildCharacter("maxim", "Maxim", "GK", 1005),
] as const;

export const COMMUNITY_CONTACT = {
  brandName: "TRANSFERMARKT FLASH PEAK",
  brandOwner: "LEOZEO GAMING",
  adminPhoneDisplay: "+62 812-6629-8760",
  adminWhatsappDigits: "6281266298760",
  tiktokHandle: "@transfermarktflashpeak",
  tiktokUrl: "https://www.tiktok.com/@transfermarktflashpeak",
  qrisNmid: "ID1025468163841",
} as const;

const CHARACTER_MAP = new Map<string, GameCharacter>(
  GAME_CHARACTERS.map((character) => [character.key, character])
);

const POSITION_SET = new Set<string>(PLAYER_POSITIONS);

export function getCharacterByKey(key: string): GameCharacter | null {
  return CHARACTER_MAP.get(key.trim().toLowerCase()) ?? null;
}

export function isValidPosition(value: string): value is PlayerPosition {
  return POSITION_SET.has(value);
}

export function normalizeContactDigits(raw: string): string {
  const stripped = raw
    .trim()
    .replace(/[\s()-]/g, "")
    .replace(/^\+/, "");
  if (!/^\d{10,15}$/.test(stripped)) {
    throw new RangeError(
      "Nomor kontak harus terdiri dari 10 hingga 15 digit angka."
    );
  }
  return stripped;
}

export function maskContact(raw: string | null | undefined): string {
  if (!raw) {
    return "-";
  }
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 0) {
    return "-";
  }
  if (digits.length < 6) {
    return "****";
  }
  return `${digits.slice(0, 3)}****${digits.slice(-2)}`;
}

export function toWhatsAppUrl(phoneRaw: string, message?: string): string {
  const digits = normalizeContactDigits(phoneRaw);
  const international = digits.startsWith("0")
    ? `62${digits.slice(1)}`
    : digits;
  const baseUrl = `https://wa.me/${international}`;
  if (!message || message.trim().length === 0) {
    return baseUrl;
  }
  return `${baseUrl}?text=${encodeURIComponent(message)}`;
}
