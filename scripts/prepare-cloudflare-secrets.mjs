import { mkdir, readFile, writeFile } from "node:fs/promises";
import dotenv from "dotenv";

const requiredSecretNames = [
  "APP_ACCESS_PIN",
  "APP_SESSION_SECRET",
  "APP_PIN_LIMITER_SECRET",
  "SUPABASE_URL",
  "SUPABASE_SECRET_KEY"
];

const envFile = await readFile(".env", "utf8").catch(() => {
  throw new Error("Missing .env. Copy .env.example to .env and fill in the required server secrets.");
});
const values = dotenv.parse(envFile);

const missing = requiredSecretNames.filter((name) => !values[name]?.trim());
if (missing.length > 0) {
  throw new Error("Missing required values in .env: " + missing.join(", "));
}

const secrets = Object.fromEntries(
  requiredSecretNames.map((name) => [name, values[name]])
);

await mkdir(".wrangler", { recursive: true });
await writeFile(".wrangler/secrets.json", JSON.stringify(secrets, null, 2), {
  encoding: "utf8",
  mode: 0o600
});

console.log("Prepared .wrangler/secrets.json with the required Worker secrets. Secret values were not printed.");
