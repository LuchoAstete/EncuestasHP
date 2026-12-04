import { Service } from "node-windows";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

// 1. Cargar variables de entorno
dotenv.config();

// 2. Definir __dirname en ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 3. Definir la ruta del script compilado en producción (dist/index.js)
const serviceScript =
  process.env.SERVICE_SCRIPT || path.resolve(__dirname, "dist", "index.js");

const svc = new Service({
  name: process.env.SERVICE_NAME || "HP_EncuestaWeb_Backend",
  description:
    process.env.SERVICE_DESCRIPTION || "Servidor Backend de Encuestas",
  script: serviceScript,
  workingdirectory: __dirname, // Asegura que se ejecute en la raíz del backend
  nodeOptions: ["--harmony", "--max_old_space_size=10240"],
});

svc.on("install", function () {
  console.log("Servicio instalado con éxito. Iniciando...");
  svc.start();
});

svc.on("alreadyinstalled", function () {
  console.log("El servicio ya estaba instalado.");
});

svc.on("start", function () {
  console.log("Servicio de Backend iniciado correctamente.");
});

svc.install();

// svc.on("uninstall", function () {
//   console.log("Uninstall complete.");
//   console.log("The service exists: ", svc.exists);
// });
// svc.uninstall();

/*
abrir una consola con permisos de administrador
pararse en la ruta del proyecto
verificar que script este en la ruta correcta
ejecutar
npm install -g node-windows
npm link node-windows
node service.js
 */
