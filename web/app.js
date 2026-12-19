// Replace with your deployed Cloudflare Worker URL.
const XRS_API = "https://REPLACE-WITH-YOUR-WORKER.workers.dev";
const form = document.getElementById("lookup");
const input = document.getElementById("domain");
const message = document.getElementById("message");
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const name = input.value.trim().toLowerCase();
  if (!/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.xrs$/.test(name)) {
    message.textContent = "Format tidak valid. Gunakan contoh: zeros.xrs"; return;
  }
  if (XRS_API.includes("REPLACE-WITH-YOUR-WORKER")) {
    message.textContent = "Resolver belum dikonfigurasi. Admin perlu memasang URL API terlebih dahulu."; return;
  }
  message.textContent = "Mencari domain di XRS Registry...";
  try {
    const response = await fetch(`${XRS_API}/api/resolve?name=${encodeURIComponent(name)}`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Domain tidak ditemukan.");
    const target = new URL(data.target);
    if (target.protocol !== "https:") throw new Error("Hanya tujuan HTTPS yang diizinkan.");
    message.textContent = `Domain ditemukan. Menghubungkan ke ${target.hostname}...`;
    window.location.assign(target.href);
  } catch (error) { message.textContent = error.message || "Tidak dapat menghubungi XRS Registry."; }
});
