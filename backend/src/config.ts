import "dotenv/config";

export const PORT = Number(process.env.PORT) || 3000;
export const MONGODB_URI = process.env.MONGODB_URI || "";
export const JWT_SECRET = process.env.JWT_SECRET || "";
export const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";

export function validateConfig(): void {
  const missing: string[] = [];

  if (!MONGODB_URI) missing.push("MONGODB_URI");
  if (!JWT_SECRET) missing.push("JWT_SECRET");

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(", ")}. Copy .env.example to .env and fill them in.`
    );
  }
}
