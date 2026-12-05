import type { Plugin } from "vite";
import { handleAdapterRequest } from "./adapter-route";

export function adapterDevRoute(): Plugin {
  return { name: "kreationale-adapter", configureServer(server) {
    server.middlewares.use("/api/chat", async (req, res) => {
      try {
        const buffers: Buffer[] = []; let total = 0;
        for await (const chunk of req) {
          const buffer = Buffer.from(chunk); total += buffer.length;
          if (total > 147456) { res.writeHead(413); res.end(); return; }
          buffers.push(buffer);
        }
        const response = await handleAdapterRequest(req.method ?? "GET", total ? JSON.parse(Buffer.concat(buffers).toString()) : null);
        res.writeHead(response.status, Object.fromEntries(response.headers)); res.end(await response.text());
      } catch { res.writeHead(400, { "cache-control": "no-store" }); res.end(); }
    });
  } };
}
