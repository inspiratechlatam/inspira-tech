/** GET /api/precio: precio vigente para mostrar. No revela cuántos cupos quedan. */
import { program } from "../src/config/program";
import { EARLY_BIRD_SLOTS } from "./config";
import { json, paymentsEnabled, type Env, type Sql } from "./env";

export const handlePrice = async (env: Partial<Env>, sql: Sql | null) => {
  const response = (tier: "early_bird" | "regular") =>
    json({ ok: true, tier, price: tier === "early_bird" ? program.earlyBird.price : program.regular.price });
  if (!sql || !paymentsEnabled(env)) return response("early_bird");
  try {
    const [row] = await sql`
      select count(*)::int as n from inscripciones
      where cohorte = ${program.cohort} and precio_tipo = 'early_bird'
        and (estado = 'pagado' or (estado = 'pendiente' and reserva_vence_en > now()))`;
    return response(row.n < EARLY_BIRD_SLOTS ? "early_bird" : "regular");
  } catch {
    return json({ ok: false }, 503);
  }
};
