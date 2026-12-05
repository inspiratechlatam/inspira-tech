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
