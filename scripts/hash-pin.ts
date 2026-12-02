import { hashSecret } from "../src/lib/auth/crypto";

const pin = process.argv[2];
if (!pin || pin.trim().length < 4) {
  console.error("Usage: npm run auth:hash -- <YOUR_PIN_OR_CODE>");
  process.exit(1);
}

console.log(hashSecret(pin.trim()));
