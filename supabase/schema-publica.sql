-- Pegar en Supabase > SQL Editor > Run (Plan B, sin variables en Netlify).
-- La clave pública solo podrá AÑADIR filas; nadie podrá leerlas, editarlas ni borrarlas con ella.
drop policy if exists "anon puede insertar" on ev;
drop policy if exists "anon puede insertar" on forms;
create policy "anon puede insertar" on ev for insert to anon with check (true);
create policy "anon puede insertar" on forms for insert to anon with check (true);
grant insert on ev, forms to anon;
grant usage, select on all sequences in schema public to anon;
