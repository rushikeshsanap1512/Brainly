import crypto from "crypto";

export function generateShareHash(bytes = 12): string {
  return crypto.randomBytes(bytes).toString("base64url");
}
