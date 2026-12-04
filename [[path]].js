// Cloudflare Pages Function: meneruskan /v1/* ke gutsai dengan key tersimpan di server.
// Secret di Pages > Settings > Variables and secrets:
//   UPSTREAM_KEY = API key gutsai
//   ACCESS_TOKEN = kata sandi buatan Anda

const UPSTREAM = "https://api.gutsai.id/v1";

export async function onRequest({ request, env }) {
  const url = new URL(request.url);
  const isModels = request.method === "GET" && url.pathname === "/v1/models";

  if (env.ACCESS_TOKEN && !isModels) {
    const sent = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    if (sent !== env.ACCESS_TOKEN) {
      return new Response(JSON.stringify({ error: "Kata sandi akses salah" }), {
        status: 401, headers: { "Content-Type": "application/json" },
      });
    }
  }

  const headers = new Headers();
  headers.set("Content-Type", request.headers.get("Content-Type") || "application/json");
  headers.set("Authorization", "Bearer " + env.UPSTREAM_KEY);

  const res = await fetch(UPSTREAM + url.pathname.slice(3) + url.search, {
    method: request.method,
    headers,
    body: ["GET", "HEAD"].includes(request.method) ? undefined : request.body,
  });
  return new Response(res.body, { status: res.status, headers: res.headers });
}
