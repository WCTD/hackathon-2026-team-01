import type { Plugin } from "vite";
import { MAX_BODY_BYTES, clientKey, handleAdapterRequest, isJson } from "./adapter-route";

export function adapterDevRoute(): Plugin {
  return { name: "kreationale-adapter", configureServer(server) {
    server.middlewares.use("/api/chat", async (req, res) => {
      try {
        const method = (req.method ?? "GET").toUpperCase();
        if (method === "POST" && !isJson(req.headers["content-type"])) { res.writeHead(415, { "cache-control": "no-store" }); res.end(); return; }
        const buffers: Buffer[] = []; let total = 0;
        for await (const chunk of req) {
          const buffer = Buffer.from(chunk); total += buffer.length;
          if (total > MAX_BODY_BYTES) { res.writeHead(413, { "cache-control": "no-store" }); res.end(); return; }
          buffers.push(buffer);
        }
        const client = clientKey(req.headers, req.socket.remoteAddress);
        const response = await handleAdapterRequest(method, total ? JSON.parse(Buffer.concat(buffers).toString()) : null, client);
        res.writeHead(response.status, Object.fromEntries(response.headers)); res.end(await response.text());
      } catch { res.writeHead(400, { "cache-control": "no-store" }); res.end(); }
    });
  } };
}
