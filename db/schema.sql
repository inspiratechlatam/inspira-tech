-- Inscripciones de Inspira Tech (Neon / Postgres).
-- Cómo aplicarlo: Neon > SQL Editor > pegar todo > Run. Se puede ejecutar más de una vez.

create table if not exists inscripciones (
  id                 bigint generated always as identity primary key,
  cohorte            text        not null,
  nombre             text        not null,
  apellidos          text        not null,
  correo             text        not null,
  celular            text        not null,
  pais               text        not null,
  fecha_nacimiento   date        not null,
  motivos            text[]      not null,
  fuente             text        not null,
  utm                jsonb       not null default '{}'::jsonb,

  estado             text        not null default 'pendiente'
                     check (estado in ('pendiente', 'pagado', 'rechazado', 'reembolsado')),
  tipo               text        not null default 'pagante'
                     check (tipo in ('pagante', 'beca', 'semibeca')),
  referido_por       text,
  codigo             text,

  -- Pago (fase 3)
  monto              numeric(10, 2),
  moneda             text,
  mp_preference_id   text,
  mp_payment_id      text unique,
  airtable_record_id text,
  correo_enviado_en  timestamptz,

  acepto_terminos_en timestamptz not null,
  creado_en          timestamptz not null default now(),
  actualizado_en     timestamptz not null default now(),
  pagado_en          timestamptz,

  -- Una sola inscripción por correo en cada cohorte.
  unique (cohorte, correo)
);

create index if not exists inscripciones_estado_idx on inscripciones (cohorte, estado);

-- ---------- Fase 3: pago, cupos early bird y sincronización con Airtable ----------
alter table inscripciones add column if not exists precio_tipo text check (precio_tipo in ('early_bird', 'regular'));
alter table inscripciones add column if not exists reserva_vence_en timestamptz;
alter table inscripciones add column if not exists pago_duplicado_id text;
alter table inscripciones add column if not exists observacion text;
alter table inscripciones add column if not exists airtable_sincronizado_en timestamptz;

-- Aparta el precio para una inscripción pendiente. El candado por cohorte evita que dos personas
-- tomen a la vez el último cupo early bird. Un cupo está ocupado si está pagado o apartado sin vencer.
create or replace function reservar_cupo(
  p_id bigint, p_cupos int, p_minutos int, p_early numeric, p_regular numeric, p_moneda text
) returns table (o_precio_tipo text, o_monto numeric, o_vence timestamptz)
language plpgsql as $$
declare
  v_cohorte text;
  v_ocupados int;
  v_tipo text;
  v_monto numeric;
  v_vence timestamptz;
begin
  select cohorte into v_cohorte from inscripciones where id = p_id;
  if v_cohorte is null then return; end if;
  perform pg_advisory_xact_lock(hashtext('cupos:' || v_cohorte));

  perform 1 from inscripciones where id = p_id and estado = 'pendiente' and tipo = 'pagante' for update;
  if not found then return; end if;

  select count(*) into v_ocupados from inscripciones i
   where i.cohorte = v_cohorte and i.id <> p_id and i.precio_tipo = 'early_bird'
     and (i.estado = 'pagado' or (i.estado = 'pendiente' and i.reserva_vence_en > clock_timestamp()));

  if v_ocupados < p_cupos then v_tipo := 'early_bird'; v_monto := p_early;
  else v_tipo := 'regular'; v_monto := p_regular;
  end if;
  v_vence := clock_timestamp() + make_interval(mins => p_minutos);

  update inscripciones
     set precio_tipo = v_tipo, monto = v_monto, moneda = p_moneda, reserva_vence_en = v_vence, actualizado_en = now()
   where id = p_id;

  return query select v_tipo, v_monto, v_vence;
end;
$$;

-- Personas que dejan su correo para recibir un recurso gratuito (página /recursos).
create table if not exists leads_recursos (
  id          bigint generated always as identity primary key,
  correo      text        not null,
  nombre      text        not null,
  celular     text        not null,
  recurso     text        not null,
  utm         jsonb       not null default '{}'::jsonb,
  acepto_en   timestamptz not null,
  creado_en   timestamptz not null default now(),
  unique (recurso, correo)
);

-- Copia de los interesados a Airtable (tabla "Interesados").
alter table leads_recursos add column if not exists airtable_sincronizado_en timestamptz;

-- Cuándo se agregó la persona a los contactos de Resend (campañas de correo).
alter table leads_recursos add column if not exists resend_sincronizado_en timestamptz;
