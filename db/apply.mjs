/**
 * Aplica db/schema.sql a la base indicada por DATABASE_URL_UNPOOLED (conexión directa).
 * Uso: npm run db:apply   (lee .env.local, que crea `neon env pull`)
 */
import { readFile } from "node:fs/promises";
import { Pool } from "@neondatabase/serverless";

const url = process.env.DATABASE_URL_UNPOOLED;
if (!url) {
  console.error("Falta DATABASE_URL_UNPOOLED. Ejecuta primero: neon env pull");
  process.exit(1);
}

const pool = new Pool({ connectionString: url });
const tables = async () => {
  const { rows } = await pool.query(
    "select table_name from information_schema.tables where table_schema = 'public' order by 1",
  );
  return rows.map((r) => r.table_name).join(", ") || "(ninguna)";
};

try {
  console.log("Rama de Neon:", process.env.NEON_BRANCH ?? "(desconocida)");
  console.log("Tablas antes:", await tables());
  await pool.query(await readFile(new URL("./schema.sql", import.meta.url), "utf8"));
  console.log("Tablas después:", await tables());
  const { rows } = await pool.query("select count(*)::int as n from inscripciones");
  console.log("Filas en inscripciones:", rows[0].n);
} finally {
  await pool.end();
}
