/* Site configuration. No secrets live here — this file is public.
   API_BASE: leave "" when the Node server (server/src/server.mjs) serves both the site and /api (recommended).
   If you host the frontend elsewhere (any static host),
   set it to the URL of your self-hosted server, e.g. "https://api.example.com". */
window.SK = window.SK || {};
SK.config = {
  API_BASE: "",
  EMAIL: "sowmyadevx@gmail.com",
  ANALYTICS: true
};
