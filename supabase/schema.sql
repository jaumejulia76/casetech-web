-- Pegar en Supabase > SQL Editor > Run
create table if not exists ev (
  id bigint generated always as identity primary key,
  ts bigint, sid text, type text, detail text, country text, region text, city text, device text, ref text, ms bigint
);
create table if not exists forms (
  id bigint generated always as identity primary key,
  ts bigint, origen text, nombre text, email text, telefono text, empresa text, perfil text, unidades text, mensaje text,
  marketing int, pagina text, country text, city text, mail_ok int default 0, mail_info text, responded int default 0
);
create index if not exists ev_ts on ev(ts);
alter table ev enable row level security;     -- sin políticas: solo la clave de servicio puede leer/escribir
alter table forms enable row level security;
