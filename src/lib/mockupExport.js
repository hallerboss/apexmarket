// Rasterizes the exact same SVG the preview shows, so the published product
// image always matches what the admin saw on screen.
import { buildMockupSvg } from "@/lib/mockupSvg";

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

export async function renderMockupBlob({ garment, color, logoUrl, logoScale = 0.7, scale = 2 }) {
  const svg = buildMockupSvg({ garment, colorHex: color, logoUrl, logoScale });
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
  try {
    const img = await loadImage(url);
    const canvas = document.createElement("canvas");
    canvas.width = 1000 * scale;
    canvas.height = 1250 * scale;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  } finally {
    URL.revokeObjectURL(url);
  }
}