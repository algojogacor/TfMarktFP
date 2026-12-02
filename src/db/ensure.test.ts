import { describe, expect, it } from "vitest";
import { isRemoteLibSqlUrl } from "./ensure";

describe("isRemoteLibSqlUrl", () => {
  it("detects remote Turso/libSQL URLs that should skip runtime migrations", () => {
    expect(
      isRemoteLibSqlUrl(
        "libsql://transfermarktflashpeak.aws-ap-southeast-1.turso.io"
      )
    ).toBe(true);
    expect(isRemoteLibSqlUrl("https://db.turso.io")).toBe(true);
    expect(isRemoteLibSqlUrl("http://127.0.0.1:8080")).toBe(true);
  });

  it("returns false for local SQLite file or in-memory URLs", () => {
    expect(isRemoteLibSqlUrl("file:./local.db")).toBe(false);
    expect(isRemoteLibSqlUrl(":memory:")).toBe(false);
  });
});
