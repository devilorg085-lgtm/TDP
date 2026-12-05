import { getStore } from "@netlify/blobs";

// GET /api/dl  -> {"n": sany}      POST /api/dl -> sany 1 artdyrylýar
export default async (req) => {
  const store = getStore("tpd");
  let n = parseInt((await store.get("downloads")) || "0", 10) || 0;
  if (req.method === "POST") {
    n += 1;
    await store.set("downloads", String(n));
  }
  return new Response(JSON.stringify({ n }), {
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
};

export const config = { path: "/api/dl" };
