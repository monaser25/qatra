import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const source = new URL("../src/app/icon.svg", import.meta.url);
const target = new URL("../src/app/favicon.ico", import.meta.url);
const svg = await readFile(source);
const png = await sharp(svg).resize(64, 64).png().toBuffer();
const header = Buffer.alloc(22);

header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(1, 4);
header.writeUInt8(64, 6);
header.writeUInt8(64, 7);
header.writeUInt8(0, 8);
header.writeUInt8(0, 9);
header.writeUInt16LE(1, 10);
header.writeUInt16LE(32, 12);
header.writeUInt32LE(png.length, 14);
header.writeUInt32LE(header.length, 18);

await writeFile(target, Buffer.concat([header, png]));
