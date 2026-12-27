import { preview } from "vite";
const server = await preview({
  base: "/the-forgotten-sankranti/",
  preview: { host: "127.0.0.1", port: 4197 },
});
try {
  process.env.GAME_URL = server.resolvedUrls.local[0];
  console.log("Testing production subpath", process.env.GAME_URL);
  await import("./play.mjs");
} finally {
  server.httpServer.closeAllConnections();
  server.httpServer.close();
}
