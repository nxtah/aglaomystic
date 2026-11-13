// Buat/reset admin: npm run admin:create -- email@domain.com "Nama" [password]
// Tanpa password, dibuat acak dan dicetak sekali.
import { randomBytes } from "node:crypto";
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { admins } from "../lib/db/schema";
import { hashPassword } from "../lib/auth-hash";

const [email, name, pw] = process.argv.slice(2);
if (!email || !name) { console.error('Pakai: npm run admin:create -- email "Nama" [password]'); process.exit(1); }
const password = pw ?? randomBytes(12).toString("base64url");
if (password.length < 10) { console.error("Password minimal 10 karakter"); process.exit(1); }

async function main() {
  const db = drizzle({ client: new Pool({ connectionString: process.env.DATABASE_URL }) });
  await db.insert(admins).values({ email: email.toLowerCase(), name, passwordHash: hashPassword(password) })
  .onConflictDoUpdate({ target: admins.email, set: { name, passwordHash: hashPassword(password) } });
console.log(`Admin siap: ${email}`);
  if (!pw) console.log(`Password: ${password}`);
  process.exit(0);
}
main();
