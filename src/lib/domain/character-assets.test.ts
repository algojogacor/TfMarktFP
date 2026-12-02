import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { GAME_CHARACTERS } from "./characters";

describe("12 Flash Peak character assets & mobile size budget", () => {
  const publicDir = path.join(process.cwd(), "public");

  it("has valid 2D face/card WebPs and 3D GLB models for all 12 characters within mobile budgets", () => {
    expect(GAME_CHARACTERS).toHaveLength(12);

    for (const char of GAME_CHARACTERS) {
      const facePath = path.join(publicDir, char.faceImagePath);
      const cardPath = path.join(publicDir, char.cardImagePath);
      const glbPath = path.join(publicDir, char.modelPath);

      expect(fs.existsSync(facePath), `Missing ${char.faceImagePath}`).toBe(
        true
      );
      expect(fs.existsSync(cardPath), `Missing ${char.cardImagePath}`).toBe(
        true
      );
      expect(fs.existsSync(glbPath), `Missing ${char.modelPath}`).toBe(true);

      const faceSize = fs.statSync(facePath).size;
      const cardSize = fs.statSync(cardPath).size;
      const glbSize = fs.statSync(glbPath).size;

      expect(faceSize).toBeGreaterThan(500);
      expect(faceSize).toBeLessThanOrEqual(20 * 1024); // <= 20 KB
      expect(cardSize).toBeGreaterThan(1_000);
      expect(cardSize).toBeLessThanOrEqual(65 * 1024); // <= 65 KB
      expect(glbSize).toBeGreaterThan(100 * 1024);
      expect(glbSize).toBeLessThanOrEqual(1.5 * 1024 * 1024); // <= 1.5 MB
    }
  });
});
