import { Service } from "node-windows";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

// Configurar __dirname para ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Intentar cargar variables de entorno
try {
  dotenv.config();
} catch (error) {
  // dotenv es opcional
}

// Apuntar directamente a serve-app.js en la raíz de 'front'
const serviceScript =
  process.env.SERVICE_SCRIPT || path.resolve(__dirname, "serve-app.js");

const httpsEnabled = String(process.env.VITE_HTTPS || "true").toLowerCase() === "true";
const httpsKeyPath =
  process.env.APP_HTTPS_KEY ||
  path.resolve(__dirname, "https", "hpmedical.key");
const httpsCertPath =
  process.env.APP_HTTPS_CERT ||
  path.resolve(__dirname, "https", "STAR_hpmedical_com_bo.crt");
const servicePort = String(process.env.PORT || 56569);

const svc = new Service({
  name: process.env.SERVICE_NAME || "PR360Desktop",
  description:
    process.env.SERVICE_DESCRIPTION ||
    "PR-360 Desktop web service",
  script: serviceScript,
  nodeOptions: ["--harmony", "--max_old_space_size=10240"],
  env: [
    { name: "PORT", value: servicePort },
    { name: "VITE_HTTPS", value: httpsEnabled ? "true" : "false" },
    { name: "VITE_HTTPS_KEY", value: httpsKeyPath },
    { name: "VITE_HTTPS_CERT", value: httpsCertPath },
  ],
});

svc.on("install", function () {
  console.log("Servicio instalado con éxito. Iniciando...");
  svc.start();
});

svc.on("alreadyinstalled", function () {
  console.log("El servicio ya está instalado en este sistema.");
});

svc.on("start", function () {
  console.log("Servicio iniciado correctamente.");
});

svc.on("uninstall", function () {
  console.log("Desinstalación completada.");
  console.log("¿El servicio aún existe en Windows?:", svc.exists);
});

// Control de acción
if (String(process.env.SERVICE_ACTION || "").toLowerCase() === "uninstall") {
  svc.uninstall();
} else {
  svc.install();
}