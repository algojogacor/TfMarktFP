import { NextResponse } from "next/server";
import { ZodError } from "zod";

export class ServiceError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "ServiceError";
    this.status = status;
    this.code = code;
  }
}

export function jsonError(err: unknown): NextResponse {
  if (err instanceof ServiceError) {
    return NextResponse.json(
      { error: err.message, code: err.code },
      { status: err.status }
    );
  }
  if (err instanceof ZodError) {
    const first = err.issues[0];
    const msg = first
      ? `${first.path.join(".") || "input"}: ${first.message}`
      : "Data tidak valid.";
    return NextResponse.json(
      { error: msg, code: "VALIDATION_ERROR", issues: err.issues },
      { status: 400 }
    );
  }
  if (err instanceof RangeError) {
    return NextResponse.json(
      { error: err.message, code: "RANGE_ERROR" },
      { status: 400 }
    );
  }
  console.error("[API_ERROR]", err);
  return NextResponse.json(
    { error: "Terjadi kesalahan pada server.", code: "INTERNAL_ERROR" },
    { status: 500 }
  );
}
