export default function GarmentPreview({ garment, color, logoUrl, logoScale = 0.7, className = "" }) {
  const pa = garment.printArea;
  const boxW = pa.w * logoScale;
  const boxH = pa.h * logoScale;

  return (
    <svg viewBox="0 0 1000 1250" className={className} role="img" aria-label={`${garment.label} mockup preview`}>
      <rect width="1000" height="1250" fill="#ffffff" />
      <path d={garment.body} fill={color} stroke="rgba(0,0,0,0.12)" strokeWidth="3" />
      {(garment.details || []).map((d, i) => (
        <path
          key={i}
          d={d.d}
          fill={d.fill || "none"}
          stroke={d.stroke || "none"}
          strokeWidth={d.width || 0}
          strokeLinecap="round"
        />
      ))}
      {logoUrl && (
        <image
          href={logoUrl}
          x={pa.x + (pa.w - boxW) / 2}
          y={pa.y + (pa.h - boxH) / 2}
          width={boxW}
          height={boxH}
          preserveAspectRatio="xMidYMid meet"
        />
      )}
    </svg>
  );
}