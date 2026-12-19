let base = "", secret = "";
const el = id => document.getElementById(id);
const say = text => el("status").textContent = text;
async function call(path, options = {}) {
  const r = await fetch(base + path, { ...options, headers: {"Content-Type":"application/json", ...(options.headers || {}), ...(secret ? {Authorization:`Bearer ${secret}`} : {})} });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || `HTTP ${r.status}`);
  return data;
}
async function load() {
  const data = await call("/api/domains");
  const list = el("list"); list.replaceChildren();
  if (!data.domains.length) { list.textContent = "Registry masih kosong."; return; }
  for (const domain of data.domains) {
    const row = document.createElement("div"); row.className = "entry";
    const info = document.createElement("div");
    const name = document.createElement("b"); name.textContent = domain.name;
    const target = document.createElement("small"); target.textContent = domain.target;
    info.append(name, target);
    const del = document.createElement("button"); del.className = "delete"; del.textContent = "DELETE";
    del.onclick = async () => { if (!confirm(`Hapus ${domain.name}?`)) return; try { await call(`/api/domains/${encodeURIComponent(domain.name)}`, {method:"DELETE"}); await load(); } catch(e) { say(e.message); } };
    row.append(info, del); list.append(row);
  }
}
el("connect").onclick = async () => { base = el("api").value.trim().replace(/\/+$/, ""); secret = el("key").value; try { await call("/api/health"); await load(); say("Terhubung."); } catch(e) { say(e.message); } };
el("refresh").onclick = async () => { try { await load(); say("Registry diperbarui."); } catch(e) { say(e.message); } };
el("create").onclick = async () => { try { await call("/api/domains", {method:"POST", body:JSON.stringify({name:el("name").value,target:el("target").value})}); el("name").value=""; el("target").value=""; await load(); say("Domain berhasil dibuat."); } catch(e) { say(e.message); } };
