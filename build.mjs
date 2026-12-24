// Build paket ekstensi lokal untuk banyak browser.
// Jalankan: node build.mjs
// Hasil:
//   dist/chromium/                        -> Chrome, Edge, Brave, Opera, Vivaldi, Mises (Load unpacked)
//   dist/firefox/                         -> Firefox desktop & Firefox Android (Load Temporary Add-on)
//   dist/Mentari-Next-Mod-chromium.zip
//   dist/Mentari-Next-Mod-firefox.zip

import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(ROOT, "dist");

const SHARED = ["src", "pet.html", "pet.js"];
const NAME = "Mentari-Next-Mod";

function readManifest() {
  return JSON.parse(fs.readFileSync(path.join(ROOT, "manifest.json"), "utf8"));
}

function copyFiles(targetDir) {
  fs.rmSync(targetDir, { recursive: true, force: true });
  fs.mkdirSync(targetDir, { recursive: true });
  for (const item of SHARED) {
    const from = path.join(ROOT, item);
    if (!fs.existsSync(from)) continue;
    fs.cpSync(from, path.join(targetDir, item), { recursive: true });
  }
}

// --- zip minimal (store/deflate) tanpa dependensi ---
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function zipDir(srcDir, outFile) {
  const files = [];
  (function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else files.push(full);
    }
  })(srcDir);

  const localParts = [];
  const centralParts = [];
  let offset = 0;
  // Tanggal tetap supaya build reproducible (2026-01-01 00:00)
  const dosTime = 0;
  const dosDate = ((2026 - 1980) << 9) | (1 << 5) | 1;

  for (const file of files) {
    const name = path.relative(srcDir, file).split(path.sep).join("/");
    const nameBuf = Buffer.from(name, "utf8");
    const data = fs.readFileSync(file);
    const deflated = zlib.deflateRawSync(data, { level: 9 });
    const useDeflate = deflated.length < data.length;
    const body = useDeflate ? deflated : data;
    const method = useDeflate ? 8 : 0;
    const crc = crc32(data);

    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6); // UTF-8 names
    local.writeUInt16LE(method, 8);
    local.writeUInt16LE(dosTime, 10);
    local.writeUInt16LE(dosDate, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(body.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    local.writeUInt16LE(0, 28);

    localParts.push(local, nameBuf, body);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt16LE(method, 10);
    central.writeUInt16LE(dosTime, 12);
    central.writeUInt16LE(dosDate, 14);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(body.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(nameBuf.length, 28);
    central.writeUInt32LE(offset, 42);
    centralParts.push(central, nameBuf);

    offset += local.length + nameBuf.length + body.length;
  }

  const centralSize = centralParts.reduce((n, b) => n + b.length, 0);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(centralSize, 12);
  end.writeUInt32LE(offset, 16);

  fs.writeFileSync(outFile, Buffer.concat([...localParts, ...centralParts, end]));
}

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

const base = readManifest();

// 1) Chromium: Chrome, Edge, Brave, Opera, Vivaldi, Mises
const chromiumDir = path.join(DIST, "chromium");
copyFiles(chromiumDir);
const chromiumManifest = { ...base };
delete chromiumManifest.browser_specific_settings;
fs.writeFileSync(path.join(chromiumDir, "manifest.json"), JSON.stringify(chromiumManifest, null, 2) + "\n");
zipDir(chromiumDir, path.join(DIST, `${NAME}-chromium.zip`));

// 2) Firefox: desktop & Android
const firefoxDir = path.join(DIST, "firefox");
copyFiles(firefoxDir);
fs.writeFileSync(path.join(firefoxDir, "manifest.json"), JSON.stringify(base, null, 2) + "\n");
zipDir(firefoxDir, path.join(DIST, `${NAME}-firefox.zip`));

console.log("Build selesai:");
console.log("  dist/chromium/  -> Chrome, Edge, Brave, Opera, Vivaldi, Mises (Load unpacked)");
console.log("  dist/firefox/   -> Firefox (about:debugging -> Load Temporary Add-on)");
console.log(`  dist/${NAME}-chromium.zip`);
console.log(`  dist/${NAME}-firefox.zip`);
