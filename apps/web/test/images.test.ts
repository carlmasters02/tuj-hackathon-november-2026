import { describe, expect, it } from "vitest";
import sharp from "sharp";
import { artToSvg, CANVAS_H, CANVAS_W, type Stroke } from "@hm/shared/creation";
import { dHashOf, makePreview, normalizeImage, readWatermark, viewerWatermark, watermarkedMaster } from "@/lib/server/images";

// Exercises every sharp path the app relies on (SVG rasterising, decoding uploads, the pixel cap,
// watermarking, previews) so a sharp upgrade that changes any of them fails here, not in production.

const KEY = new Uint8Array(32).fill(7);
const WM = { workId: "3f0c2a8e-5b1d-4c6e-9a7f-1e2d3c4b5a69", ownerId: "8a7b6c5d-4e3f-4a1b-8c9d-0e1f2a3b4c5d", timestamp: 1_764_000_000 };

const strokes = [
  { type: "stroke", seq: 0, t: 0, tool: "pen", color: "#1e40af", size: 12, pts: [100, 100, 600, 450, 1100, 800] },
  { type: "stroke", seq: 1, t: 1, tool: "rect", color: "#b91c1c", size: 4, pts: [200, 600, 500, 850] },
] as unknown as Stroke[];

async function photo(width: number, height: number, orientation?: number): Promise<Buffer> {
  const img = sharp({ create: { width, height, channels: 3, background: { r: 200, g: 120, b: 40 } } }).jpeg();
  return (orientation ? img.withMetadata({ orientation }) : img).toBuffer();
}

describe("server image pipeline (sharp)", () => {
  it("rasterises a drawing's SVG at canvas size, as finalize does", async () => {
    const png = await sharp(Buffer.from(artToSvg(strokes))).png().toBuffer();
    const meta = await sharp(png).metadata();
    expect([meta.format, meta.width, meta.height]).toEqual(["png", CANVAS_W, CANVAS_H]);
    const norm = await normalizeImage(png);
    // the pen stroke passes through (600, 450); the paper is not that colour
    const i = (450 * norm.width + 600) * 4;
    expect(Array.from(norm.raw.subarray(i, i + 3))).toEqual([0x1e, 0x40, 0xaf]);
  });

  it("applies EXIF orientation and drops metadata from uploads", async () => {
    const norm = await normalizeImage(await photo(40, 20, 6)); // 6 = rotate 90° clockwise
    expect([norm.width, norm.height, norm.raw.length]).toEqual([20, 40, 20 * 40 * 4]);
    const reencoded = await sharp(norm.raw, { raw: { width: norm.width, height: norm.height, channels: 4 } }).png().toBuffer();
    const meta = await sharp(reencoded).metadata();
    expect([meta.exif, meta.orientation]).toEqual([undefined, undefined]);
  });

  it("refuses images over the 50-megapixel cap", async () => {
    await expect(normalizeImage(await photo(8000, 6400))).rejects.toThrow(/pixel limit/i);
  });

  it("round-trips the ownership watermark and gives stable hashes", async () => {
    const norm = await normalizeImage(await sharp(Buffer.from(artToSvg(strokes))).png().toBuffer());
    const master = await watermarkedMaster(norm.raw, norm.width, norm.height, WM, KEY);
    expect(await readWatermark(master, KEY)).toMatchObject(WM);
    const hash = await dHashOf(norm.raw, norm.width, norm.height);
    expect(hash).toMatch(/^[0-9a-f]+$/);
    expect(await dHashOf(norm.raw, norm.width, norm.height)).toBe(hash);
  });

  it("makes ≤1200 px WebP previews with the tiled SVG watermarks", async () => {
    const norm = await normalizeImage(await photo(2400, 1600));
    const preview = await makePreview(norm.raw, norm.width, norm.height, "ada <&> \"lovelace\"");
    expect([preview.width, preview.height]).toEqual([1200, 800]);
    const meta = await sharp(preview.buf).metadata();
    expect([meta.format, meta.width, meta.height]).toEqual(["webp", 1200, 800]);
    const served = await sharp(await viewerWatermark(preview.buf, "viewer", "2026-11-29")).metadata();
    expect([served.format, served.width, served.height]).toEqual(["webp", 1200, 800]);
  });
});
