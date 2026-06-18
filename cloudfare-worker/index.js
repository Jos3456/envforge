// cloudflare-worker/index.js
export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === "/verify") {
      const key = url.searchParams.get("key");
      if (!key) return new Response(JSON.stringify({ valid: false }), { status: 400 });

      // Replace this with your actual key validation logic (database, KV, etc.)
      // For now, a hardcoded demo key:
      const validKeys = ["ENVFORGE-DEMO-KEY-1234", "ENVFORGE-TEST-5678"];
      const valid = validKeys.includes(key.toUpperCase());
      return new Response(JSON.stringify({ valid }), {
        headers: { "Content-Type": "application/json" },
      });
    }
    return new Response("Not found", { status: 404 });
  },
};