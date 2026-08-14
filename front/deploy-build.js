import fs from "fs";
import path from "path";

const currentBuildPath = path.resolve("build");
const nextBuildPath = path.resolve("build-next");
const currentIndexPath = path.join(currentBuildPath, "index.html");
const nextIndexPath = path.join(nextBuildPath, "index.html");

const copyRecursiveSync = (source, destination, options = {}) => {
  if (!fs.existsSync(source)) {
    return;
  }

  const sourceStat = fs.statSync(source);

  if (sourceStat.isDirectory()) {
    fs.mkdirSync(destination, { recursive: true });

    fs.readdirSync(source).forEach((entry) => {
      copyRecursiveSync(
        path.join(source, entry),
        path.join(destination, entry),
        options
      );
    });

    return;
  }

  if (options.skipIndex && path.basename(source) === "index.html") {
    return;
  }

  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.copyFileSync(source, destination);
};

if (!fs.existsSync(nextIndexPath)) {
  console.error("No se encontro build-next/index.html. No se publico el build.");
  process.exit(1);
}

fs.mkdirSync(currentBuildPath, { recursive: true });

const currentStaticPath = path.join(currentBuildPath, "static");
if (fs.existsSync(currentStaticPath)) {
  fs.rmSync(currentStaticPath, { recursive: true, force: true });
}

copyRecursiveSync(nextBuildPath, currentBuildPath, { skipIndex: true });
fs.copyFileSync(nextIndexPath, currentIndexPath);

console.log("Build publicado correctamente.");
