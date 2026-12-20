// Single source of truth for the garment mockup markup: the preview renders
// this string, and the PNG export rasterizes the very same SVG.
const clamp = (n) => Math.max(0, Math.min(255, Math.round(n)));

const hexToRgb = (hex) => {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
};

// amount > 0 lightens toward white, < 0 darkens toward black
const shade = (hex, amount) => {
  const { r, g, b } = hexToRgb(hex);
  const target = amount < 0 ? 0 : 255;
  const p = Math.abs(amount) / 100;
  return `rgb(${clamp(r + (target - r) * p)},${clamp(g + (target - g) * p)},${clamp(b + (target - b) * p)})`;
};

export function buildMockupSvg({ garment, colorHex, logoUrl, logoScale = 0.7, responsive = false }) {
  const pa = garment.printArea;
  const boxW = pa.w * logoScale;
  const boxH = pa.h * logoScale;
  const lx = pa.x + (pa.w - boxW) / 2;
  const ly = pa.y + (pa.h - boxH) / 2;

  const light = shade(colorHex, 18);
  const dark = shade(colorHex, -16);
  const deeper = shade(colorHex, -34);
  const tone = (v) => ({ dark, deeper, light, white: "#ffffff" }[v] || v);

  const creases = (garment.creases || [])
    .map(
      (c) =>
        `<path d="${c.d}" fill="none" stroke="${c.tone === "light" ? "#ffffff" : deeper}" stroke-width="${
          c.w || 30
        }" stroke-opacity="${c.op ?? 0.1}" stroke-linecap="round" filter="url(#soft)"/>`
    )
    .join("");

  const details = (garment.details || [])
    .map(
      (d) =>
        `<path d="${d.d}" fill="${d.fill ? tone(d.fill) : "none"}"${
          d.stroke ? ` stroke="${tone(d.stroke)}" stroke-width="${d.width || 3}"` : ""
        }${d.dash ? ` stroke-dasharray="${d.dash}"` : ""} stroke-linecap="round" stroke-linejoin="round" opacity="${
          d.opacity ?? 1
        }"/>`
    )
    .join("");

  const sizeAttrs = responsive
    ? 'width="100%" height="100%" style="display:block;width:100%;height:auto"'
    : 'width="1000" height="1250"';

  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1000 1250" ${sizeAttrs}>
<defs>
<linearGradient id="fabric" x1="0.08" y1="0" x2="0.92" y2="1">
<stop offset="0" stop-color="${light}"/><stop offset="0.45" stop-color="${colorHex}"/><stop offset="1" stop-color="${dark}"/>
</linearGradient>
<linearGradient id="topSheen" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#ffffff" stop-opacity="0.2"/><stop offset="0.45" stop-color="#ffffff" stop-opacity="0"/>
</linearGradient>
<filter id="soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="14"/></filter>
<filter id="drop" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="16"/></filter>
<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="11"/><feColorMatrix type="saturate" values="0"/></filter>
<clipPath id="bodyClip"><path d="${garment.body}"/></clipPath>
</defs>
<rect width="1000" height="1250" fill="#ffffff"/>
<ellipse cx="500" cy="1108" rx="240" ry="22" fill="#000000" opacity="0.1" filter="url(#drop)"/>
<path d="${garment.body}" fill="url(#fabric)" stroke="${deeper}" stroke-width="2" stroke-opacity="0.28"/>
<g clip-path="url(#bodyClip)">
<rect width="1000" height="1250" filter="url(#grain)" opacity="0.055"/>
<rect width="1000" height="540" fill="url(#topSheen)"/>
${creases}
</g>
${details}
${
  logoUrl
    ? `<image x="${lx}" y="${ly}" width="${boxW}" height="${boxH}" preserveAspectRatio="xMidYMid meet" href="${logoUrl}" xlink:href="${logoUrl}"/>`
    : ""
}
</svg>`;
}