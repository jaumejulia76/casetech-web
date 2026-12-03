// CASETECH · medición anónima. Sin cookies, sin IP, sin datos personales.
const TYPES = new Set(["view","section","scroll","banner_open","banner_close","form_focus","form_submit","form_ok","form_invalid","form_fail","cta","leave","sim","video"]);
const clean = (v, n) => (typeof v === "string" ? v.replace(/[\u0000-\u001f]/g, "").slice(0, n) : null);

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === "/api/e") {
      if (request.method !== "POST") return new Response(null, { status: 405 });
      try {
        const b = await request.json();
        const type = clean(b.t, 20);
        const sid = clean(b.s, 24);
        if (!TYPES.has(type) || !sid) return new Response(null, { status: 204 });
        const cf = request.cf || {};
        const ms = Number.isFinite(b.ms) ? Math.min(Math.max(Math.round(b.ms), 0), 86400000) : null;
        await env.DB.prepare(
          "INSERT INTO ev (ts,sid,type,detail,country,region,city,device,ref,ms) VALUES (?,?,?,?,?,?,?,?,?,?)"
        ).bind(
          Date.now(), sid, type, clean(b.d, 80), clean(cf.country, 4), clean(cf.region, 60),
          clean(cf.city, 60), b.m === 1 ? "movil" : "escritorio", clean(b.r, 80), ms
        ).run();
      } catch (e) { /* nunca romper la web */ }
      return new Response(null, { status: 204 });
    }
    if (url.pathname === "/api/form") {
      const J = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
      if (request.method !== "POST") return J({ ok: false }, 405);
      try {
        const b = await request.json();
        if (b.web) return J({ ok: true }); // trampa antispam: los bots rellenan este campo
        const nombre = clean(b.nombre, 100), email = clean(b.email, 150);
        if (!nombre || !email || !/^\S+@\S+\.\S+$/.test(email)) return J({ ok: false }, 400);
        const f = {
          origen: clean(b.origen, 60), nombre, email, telefono: clean(b.telefono, 40), empresa: clean(b.empresa, 120),
          perfil: clean(b.perfil, 60), unidades: clean(b.unidades, 30), mensaje: clean(b.mensaje, 2000),
          marketing: b.marketing ? 1 : 0, pagina: clean(b.pagina, 200),
        };
        const cf = request.cf || {};
        const ins = await env.DB.prepare(
          "INSERT INTO forms (ts,origen,nombre,email,telefono,empresa,perfil,unidades,mensaje,marketing,pagina,country,city,mail_ok) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,0)"
        ).bind(Date.now(), f.origen, f.nombre, f.email, f.telefono, f.empresa, f.perfil, f.unidades, f.mensaje, f.marketing, f.pagina, clean(cf.country, 4), clean(cf.city, 60)).run();
        const id = ins.meta && ins.meta.last_row_id;
        // aviso por correo a info@ (si falla, el dato ya está guardado)
        ctx.waitUntil((async () => {
          try {
            const r = await fetch("https://formsubmit.co/ajax/info@casetech.es", {
              method: "POST",
              headers: { "Content-Type": "application/json", Accept: "application/json" },
              body: JSON.stringify({
                nombre: f.nombre, email: f.email, telefono: f.telefono || "", empresa: f.empresa || "", perfil: f.perfil || "",
                unidades: f.unidades || "", mensaje: f.mensaje || "",
                acepta_novedades: f.marketing ? "SÍ (consentimiento comercial)" : "NO",
                origen: f.origen, pagina: f.pagina,
                _subject: f.origen + " – " + f.nombre, _replyto: f.email, _template: "table", _captcha: "false",
              }),
              signal: AbortSignal.timeout(12000),
            });
            const tx = await r.text();
            let j = {}; try { j = JSON.parse(tx); } catch (e) {}
            const good = r.ok && String(j.success) === "true";
            await env.DB.prepare("UPDATE forms SET mail_ok=?, mail_info=? WHERE id=?").bind(good ? 1 : 0, (r.status + " " + tx).slice(0, 300), id).run();
          } catch (e) { try { await env.DB.prepare("UPDATE forms SET mail_info=? WHERE id=?").bind("error: " + String(e).slice(0, 200), id).run(); } catch (x) {} }
        })());
        return J({ ok: true });
      } catch (e) { return J({ ok: false }, 500); }
    }
    return env.ASSETS.fetch(request);
  },
};
