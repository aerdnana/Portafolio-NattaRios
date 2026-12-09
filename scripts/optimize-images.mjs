// Optimiza las fotos subidas desde el admin: convierte jpg/png a webp (máx. 2400 px de ancho)
// SOLO en la carpeta de salida (_site). Los originales del repositorio no se tocan.
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const UPLOADS = path.resolve("_site/assets/img/uploads");
const MAX_WIDTH = 2400;
const QUALITY = 82;

async function* walk(dir) {
  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return; // la carpeta aún no existe: no hay fotos subidas
  }
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(full);
    else yield full;
  }
}

let converted = 0;
for await (const file of walk(UPLOADS)) {
  if (!/\.(jpe?g|png)$/i.test(file)) continue;
  const out = file.replace(/\.[^.]+$/, ".webp");
  await sharp(file)
    .rotate() // respeta la orientación EXIF
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: QUALITY })
    .toFile(out);
  await fs.rm(file);
  converted++;
  console.log(`[optimize] ${path.relative(UPLOADS, file)} -> .webp`);
}
console.log(`[optimize] ${converted} imagen(es) convertida(s)`);
