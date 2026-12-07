/** Sahne HTML'ini birleştirir: yazı tipleri, ortak altyapı (kit) ve amblem yer tutucuları. */
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scenesDir = dirname(fileURLToPath(import.meta.url));
const read = (name) => readFileSync(resolve(scenesDir, name), "utf8");

export function composeScene(id, fontCss = "") {
  const emblem = "data:image/png;base64," + readFileSync(resolve(scenesDir, "emblem.png")).toString("base64");
  return read(`${id}.html`)
    .replace("/*FONTLAR*/", () => fontCss)
    .replace("/*KITCSS*/", () => read("kit.css"))
    .replace("/*KIT*/", () => read("kit.js"))
    .replace("/*ORTAK*/", () => read("ortak.js"))
    .replaceAll("__EMBLEM__", emblem);
}
