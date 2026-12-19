const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Content-Type": "application/json; charset=utf-8",
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: cors });
}
function normalizeName(input) {
  if (typeof input !== "string") return null;
  const name = input.trim().toLowerCase();
  const match = name.match(/^([a-z0-9](?:[a-z0-9-]*[a-z0-9])?)\.xrs$/);
  return match && match[1].length <= 32 ? name : null;
}
function validTarget(input) {
  try {
    const u = new URL(input);
    return u.protocol === "https:" && !u.username && !u.password;
  } catch { return false; }
}
function authorized(request, env) {
  return Boolean(env.XRS_ADMIN_KEY) &&
    request.headers.get("Authorization") === `Bearer ${env.XRS_ADMIN_KEY}`;
}
async function handle(request, env) {
  const url = new URL(request.url);
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (url.pathname === "/api/health" && request.method === "GET")
    return json({ ok: true, service: "XRS Registry API", version: "1.0.0" });
  if (!env.XRS_DOMAINS) return json({ error: "XRS_DOMAINS KV binding is missing." }, 500);

  if (url.pathname === "/api/domains" && request.method === "GET") {
    const listed = await env.XRS_DOMAINS.list({ prefix: "domain:" });
    const domains = [];
    for (const item of listed.keys) {
      const record = await env.XRS_DOMAINS.get(item.name, "json");
      if (record) domains.push(record);
    }
    return json({ domains });
  }
  if (url.pathname === "/api/resolve" && request.method === "GET") {
    const name = normalizeName(url.searchParams.get("name"));
    if (!name) return json({ error: "Format domain tidak valid. Contoh: zeros.xrs" }, 400);
    const record = await env.XRS_DOMAINS.get(`domain:${name}`, "json");
    if (!record || record.status !== "active") return json({ error: "Domain tidak ditemukan." }, 404);
    return json({ name: record.name, target: record.target, status: record.status });
  }
  if (url.pathname === "/api/domains" && request.method === "POST") {
    if (!authorized(request, env)) return json({ error: "Unauthorized." }, 401);
    let body;
    try { body = await request.json(); } catch { return json({ error: "JSON tidak valid." }, 400); }
    const name = normalizeName(body.name);
    if (!name) return json({ error: "Nama harus seperti zeros.xrs; maksimal 32 karakter sebelum .xrs." }, 400);
    if (!validTarget(body.target)) return json({ error: "Tujuan harus URL HTTPS yang valid." }, 400);
    const key = `domain:${name}`;
    if (await env.XRS_DOMAINS.get(key)) return json({ error: "Domain sudah terdaftar." }, 409);
    const record = { name, target: body.target, status: "active", createdAt: new Date().toISOString() };
    await env.XRS_DOMAINS.put(key, JSON.stringify(record));
    return json({ ok: true, domain: record }, 201);
  }
  if (url.pathname.startsWith("/api/domains/") && request.method === "DELETE") {
    if (!authorized(request, env)) return json({ error: "Unauthorized." }, 401);
    const name = normalizeName(decodeURIComponent(url.pathname.slice("/api/domains/".length)));
    if (!name) return json({ error: "Nama domain tidak valid." }, 400);
    await env.XRS_DOMAINS.delete(`domain:${name}`);
    return json({ ok: true, deleted: name });
  }
  return json({ error: "Endpoint tidak ditemukan." }, 404);
}
export default {
  async fetch(request, env) {
    try { return await handle(request, env); }
    catch { return json({ error: "Terjadi kesalahan server." }, 500); }
  },
};
