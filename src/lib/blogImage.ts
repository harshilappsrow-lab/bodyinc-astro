import { createHash } from "node:crypto";
import { mkdirSync, existsSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const dir = path.join(process.cwd(), "public", "images", "insights");

export async function localBlogImage(url: string, width = 800) {
  if (!url || !url.startsWith("http")) return url;
  const id = createHash("sha1").update(width === 800 ? url : `${url}|${width}`).digest("hex").slice(0, 16);
  const file = path.join(dir, `${id}.webp`);
  const publicPath = `/images/insights/${id}.webp`;
  if (!existsSync(file)) {
    mkdirSync(dir, { recursive: true });
    const res = await fetch(url);
    if (!res.ok) return url;
    const input = Buffer.from(await res.arrayBuffer());
    await sharp(input)
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 72 })
      .toFile(file);
  }
  return publicPath;
}
