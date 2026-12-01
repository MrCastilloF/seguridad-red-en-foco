// -----------------------------------------------------------------------------
// serve.mjs · servidor estático mínimo para el explicador (sin dependencias).
//   node serve.mjs [--port 5173] [--abrir]
// -----------------------------------------------------------------------------
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const iPort = args.indexOf("--port");
const puerto = iPort >= 0 ? Number(args[iPort + 1]) || 5173 : 5173;
const abrir = args.includes("--abrir");

const TIPOS = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".ico": "image/x-icon",
};

const servidor = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);
    let ruta = decodeURIComponent(url.pathname);
    if (ruta === "/") ruta = "/index.html";
    const destino = resolve(join(raiz, normalize(ruta)));
    if (!destino.startsWith(raiz)) {
      res.writeHead(403).end("Prohibido");
      return;
    }
    const info = await stat(destino).catch(() => null);
    const archivo = info?.isDirectory() ? join(destino, "index.html") : destino;
    const cuerpo = await readFile(archivo);
    res.writeHead(200, {
      "Content-Type": TIPOS[extname(archivo).toLowerCase()] || "application/octet-stream",
      "Cache-Control": "no-store",
    });
    res.end(cuerpo);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("No encontrado");
  }
});

servidor.listen(puerto, "127.0.0.1", async () => {
  const url = `http://127.0.0.1:${puerto}/`;
  console.log(`Explicador servido en ${url}`);
  console.log("Parámetros: ?etapa=3 · ?grabar=1 · ?despiece=60 · ?xray=1");
  if (abrir) {
    const { spawn } = await import("node:child_process");
    const cmd = process.platform === "win32" ? "cmd" : process.platform === "darwin" ? "open" : "xdg-open";
    const arg = process.platform === "win32" ? ["/c", "start", "", url] : [url];
    spawn(cmd, arg, { stdio: "ignore", detached: true }).unref();
  }
});
