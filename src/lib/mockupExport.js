// Renders the garment + logo preview to a flat PNG so it can be uploaded as a
// real product image. Mirrors GarmentPreview exactly (same 1000x1250 space).
const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

export async function renderMockupBlob({ garment, color, logoUrl, logoScale = 0.7 }) {
  const W = 1000;
  const H = 1250;
  const S = 2;
  const canvas = document.createElement("canvas");
  canvas.width = W * S;
  canvas.height = H * S;
  const ctx = canvas.getContext("2d");
  ctx.scale(S, S);

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = color;
  ctx.fill(new Path2D(garment.body));

  (garment.details || []).forEach((d) => {
    const path = new Path2D(d.d);
    if (d.fill && d.fill !== "none") {
      ctx.fillStyle = d.fill;
      ctx.fill(path);
    }
    if (d.stroke && d.stroke !== "none") {
      ctx.strokeStyle = d.stroke;
      ctx.lineWidth = d.width || 2;
      ctx.lineCap = "round";
      ctx.stroke(path);
    }
  });

  ctx.strokeStyle = "rgba(0,0,0,0.12)";
  ctx.lineWidth = 3;
  ctx.stroke(new Path2D(garment.body));

  if (logoUrl) {
    const img = await loadImage(logoUrl);
    const pa = garment.printArea;
    const boxW = pa.w * logoScale;
    const boxH = pa.h * logoScale;
    const fit = Math.min(boxW / img.width, boxH / img.height);
    const w = img.width * fit;
    const h = img.height * fit;
    ctx.drawImage(img, pa.x + (pa.w - w) / 2, pa.y + (pa.h - h) / 2, w, h);
  }

  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}