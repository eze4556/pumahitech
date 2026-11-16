import { createServer } from "node:http";
import { createReadStream, statSync } from "node:fs";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("./dist/", import.meta.url));
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".jpg": "image/jpeg", ".png": "image/png", ".mp4": "video/mp4" };
const port = Number(process.env.PUMA_PREVIEW_PORT || 4173);
createServer((request, response) => {
  let path;
  let file;
  try {
    const pathname = decodeURIComponent(new URL(request.url, "http://127.0.0.1").pathname);
    path = resolve(root, pathname === "/" ? "index.html" : "." + pathname);
    if (!path.startsWith(resolve(root) + sep)) throw new Error("Invalid path");
    file = statSync(path);
    if (!file.isFile()) throw new Error("File missing");
  } catch {
    response.writeHead(404).end();
    return;
  }

  const headers = { "Content-Type": types[extname(path)] || "application/octet-stream", "Accept-Ranges": "bytes" };
  const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.range || "");
  const start = range ? Number(range[1]) : 0;
  const end = range?.[2] ? Math.min(Number(range[2]), file.size - 1) : file.size - 1;
  if (start > end) {
    response.writeHead(416, { "Content-Range": "bytes */" + file.size }).end();
    return;
  }
  headers["Content-Length"] = end - start + 1;
  if (range) headers["Content-Range"] = "bytes " + start + "-" + end + "/" + file.size;
  response.writeHead(range ? 206 : 200, headers);
  if (request.method === "HEAD") response.end();
  else createReadStream(path, { start, end }).pipe(response);
}).listen(port, "127.0.0.1", () => console.log("Local http://127.0.0.1:" + port + "/"));
