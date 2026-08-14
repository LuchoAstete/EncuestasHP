// express-https-server.js
const express = require("express");
const path = require("path");
const https = require("https");
const fs = require("fs");
require("dotenv").config();

const app = express();

const port = process.env.PORT || 56569;
const usarHttps = process.env.SERVER_HTPPS === "true";
const buildPath = path.join(__dirname, "build");
const indexPath = path.join(buildPath, "index.html");
const maintenancePath = path.join(__dirname, "mantenimiento.html");

const sendAppOrMaintenance = (req, res) => {
  const fileToSend = fs.existsSync(indexPath) ? indexPath : maintenancePath;

  res.sendFile(fileToSend, (err) => {
    if (err) {
      res
        .status(503)
        .send("Sistema en mantenimiento. Por favor, vuelve en unos minutos.");
    }
  });
};

console.log(process.env.SERVER_HTPPS);
// Servir archivos estáticos de React
app.use(express.static(buildPath));

// Redirigir cualquier ruta al index.html de React o a mantenimiento mientras se genera el build.
app.get("*", sendAppOrMaintenance);

// Iniciar servidor HTTPS si está activado
if (usarHttps) {
  const credentials = {
    key: fs.readFileSync("C:/appmovil/https/hpmedical.key"),
    cert: fs.readFileSync(
      "C:/appmovil/https/STAR_hpmedical_com_bo.crt",
    ),
    ca: fs.readFileSync("C:/appmovil/https/full_chain.crt"),
  };

  https.createServer(credentials, app).listen(port, () => {
    console.log(`✅ Servidor HTTPS iniciado en https://localhost:${port}`);
  });
} else {
  // Como respaldo, podrías también levantar en HTTP si quisieras
  app.listen(port, () => {
    console.log(`⚠️ Servidor HTTP iniciado en http://localhost:${port}`);
  });
}
