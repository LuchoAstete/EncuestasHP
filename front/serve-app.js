import fs from "fs";
import path from "path";
import http from "http";
import https from "https";

const buildDir = path.resolve(__dirname, "..", "build-next");
const indexFile = path.join(buildDir, "index.html");
const port = Number(process.env.PORT || 56569);
const host = process.env.HOST || "0.0.0.0";
const httpsEnabled = String(process.env.VITE_HTTPS || "").toLowerCase() === "true";
const keyPath = process.env.VITE_HTTPS_KEY || path.resolve(__dirname, "..", "https", "hpmedical.key");
const certPath = process.env.VITE_HTTPS_CERT || path.resolve(__dirname, "..", "https", "STAR_hpmedical_com_bo.crt");

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

const setSecurityHeaders = (res) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "geolocation=(self), camera=(self), microphone=()");
  res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  res.setHeader(
    "Content-Security-Policy",
    [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://maps.googleapis.com https://maps.gstatic.com https://www.google.com https://www.gstatic.com https://unpkg.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com data:",
      "img-src 'self' data: blob: https:",
      "connect-src 'self' https:",
      "frame-src 'self' https://www.google.com",
      "object-src 'none'",
    ].join("; ")
  );
};

const sendFile = (res, filePath) => {
  const ext = path.extname(filePath).toLowerCase();
  setSecurityHeaders(res);
  res.setHeader("Content-Type", contentTypes[ext] || "application/octet-stream");
  fs.createReadStream(filePath).pipe(res);
};

const handleRequest = (req, res) => {
  const requestPath = decodeURIComponent((req.url || "/").split("?")[0]);
  const safePath = path
    .normalize(requestPath)
    .replace(/^(\.\.(\/|\\|$))+/, "")
    .replace(/^[\\/]+/, "");

  const filePath = path.join(buildDir, safePath);
  const isAsset = safePath && fs.existsSync(filePath) && fs.statSync(filePath).isFile();

  if (isAsset) {
    sendFile(res, filePath);
    return;
  }

  if (!fs.existsSync(indexFile)) {
    res.statusCode = 500;
    res.end("No se encontro build-next/index.html. Ejecuta primero npm run build:web.");
    return;
  }

  sendFile(res, indexFile);
};

if (!fs.existsSync(buildDir)) {
  console.error("No se encontro build-next. Ejecuta primero npm run build:web.");
  process.exit(1);
}

const serverOptions = httpsEnabled
  ? {
      key: fs.existsSync(keyPath) ? fs.readFileSync(keyPath) : undefined,
      cert: fs.existsSync(certPath) ? fs.readFileSync(certPath) : undefined,
    }
  : null;

if (httpsEnabled && (!serverOptions.key || !serverOptions.cert)) {
  console.error("Faltan certificados para HTTPS. Revisa VITE_HTTPS_KEY y VITE_HTTPS_CERT.");
  process.exit(1);
}

const server = httpsEnabled
  ? https.createServer(serverOptions, handleRequest)
  : http.createServer(handleRequest);

server.listen(port, host, () => {
  const protocol = httpsEnabled ? "https" : "http";
  console.log(`PR-360 Desktop servido en ${protocol}://${host}:${port}`);
});
