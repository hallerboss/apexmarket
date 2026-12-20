import { buildMockupSvg } from "@/lib/mockupSvg";

export default function GarmentPreview({ garment, color, logoUrl, logoScale = 0.7, className = "" }) {
  const svg = buildMockupSvg({ garment, colorHex: color, logoUrl, logoScale, responsive: true });
  return (
    <div
      className={className}
      role="img"
      aria-label={`${garment.label} mockup preview`}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}