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

export function buildMockupSvg({ garment, colorHex, logoUrl, logoScale = 1, responsive = false }) {
  const pa = garment.printArea;
  const boxW = pa.w * logoScale;
  const boxH = pa.h * logoScale;
  const lx = pa.x + (pa.w - boxW) / 2;
  const ly = pa.y + (pa.h - boxH) / 2;

  const light = shade(colorHex, 20);
  const dark = shade(colorHex, -18);
  const deeper = shade(colorHex, -44);
  const tone = (v) => ({ dark, deeper, light, white: "#ffffff", band: "url(#band)" }[v] || v);
  const at = garment.light || { cx: 500, cy: 540, rx: 250, ry: 340 };

  // Each fold gets a shadow stroke plus a thinner offset highlight, which is
  // what makes fabric read as folded rather than painted.
  const creases = (garment.creases || [])
    .map((c) => {
      const stroke = c.tone === "light" ? "#ffffff" : deeper;
      const op = c.op ?? 0.1;
      const w = c.w || 30;
      return (
        `<path d="${c.d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-opacity="${op}" stroke-linecap="round" filter="url(#soft)"/>` +
        `<path d="${c.d}" fill="none" stroke="#ffffff" stroke-width="${Math.max(5, w * 0.3)}" stroke-opacity="${Math.min(
          0.5,
          op * 1.1
        )}" stroke-linecap="round" filter="url(#soft)" transform="translate(0 -9)"/>`
      );
    })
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
<linearGradient id="fabric" x1="0.05" y1="0" x2="0.95" y2="1">
<stop offset="0" stop-color="${shade(colorHex, 15)}"/><stop offset="0.38" stop-color="${colorHex}"/><stop offset="1" stop-color="${dark}"/>
</linearGradient>
<linearGradient id="volume" x1="0" y1="0" x2="1" y2="0">
<stop offset="0" stop-color="${deeper}" stop-opacity="0.42"/><stop offset="0.17" stop-color="${deeper}" stop-opacity="0.06"/><stop offset="0.5" stop-color="${deeper}" stop-opacity="0"/><stop offset="0.83" stop-color="${deeper}" stop-opacity="0.06"/><stop offset="1" stop-color="${deeper}" stop-opacity="0.42"/>
</linearGradient>
<linearGradient id="band" x1="0" y1="0" x2="0.15" y2="1">
<stop offset="0" stop-color="${shade(colorHex, -5)}"/><stop offset="0.55" stop-color="${shade(colorHex, -22)}"/><stop offset="1" stop-color="${shade(colorHex, -10)}"/>
</linearGradient>
<linearGradient id="topSheen" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#ffffff" stop-opacity="0.24"/><stop offset="0.42" stop-color="#ffffff" stop-opacity="0"/>
</linearGradient>
<linearGradient id="bottomShade" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="${deeper}" stop-opacity="0"/><stop offset="1" stop-color="${deeper}" stop-opacity="0.45"/>
</linearGradient>
<radialGradient id="chest" gradientUnits="userSpaceOnUse" cx="${at.cx}" cy="${at.cy}" r="${at.rx}">
<stop offset="0" stop-color="#ffffff" stop-opacity="0.3"/><stop offset="0.55" stop-color="#ffffff" stop-opacity="0.07"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
</radialGradient>
<pattern id="weave" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
<path d="M0 2 H4" stroke="${deeper}" stroke-opacity="0.07" stroke-width="1"/>
<path d="M2 0 V4" stroke="#ffffff" stroke-opacity="0.07" stroke-width="1"/>
</pattern>
<filter id="soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="13"/></filter>
<filter id="soft2" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="4"/></filter>
<filter id="drop" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="17"/></filter>
<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="11"/><feColorMatrix type="saturate" values="0"/></filter>
<clipPath id="bodyClip"><path d="${garment.body}"/></clipPath>
</defs>
<rect width="1000" height="1250" fill="#ffffff"/>
<ellipse cx="500" cy="1106" rx="242" ry="21" fill="#000000" opacity="0.1" filter="url(#drop)"/>
<path d="${garment.body}" fill="#000000" opacity="0.11" filter="url(#soft)" transform="translate(0 12)"/>
<path d="${garment.body}" fill="url(#fabric)" stroke="${deeper}" stroke-width="1.6" stroke-opacity="0.2"/>
<g clip-path="url(#bodyClip)">
<rect width="1000" height="1250" filter="url(#grain)" opacity="0.05"/>
<rect width="1000" height="1250" fill="url(#weave)"/>
<rect width="1000" height="1250" fill="url(#volume)"/>
<ellipse cx="${at.cx}" cy="${at.cy}" rx="${at.rx}" ry="${at.ry}" fill="url(#chest)"/>
<rect width="1000" height="540" fill="url(#topSheen)"/>
<rect x="0" y="820" width="1000" height="430" fill="url(#bottomShade)"/>
<path d="${garment.body}" fill="none" stroke="${deeper}" stroke-width="46" stroke-opacity="0.28" filter="url(#soft)"/>
<path d="${garment.body}" fill="none" stroke="#ffffff" stroke-width="16" stroke-opacity="0.2" filter="url(#soft)" transform="translate(0 9)"/>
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