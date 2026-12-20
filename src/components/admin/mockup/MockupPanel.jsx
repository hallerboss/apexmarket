import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { GARMENTS } from "@/components/admin/mockup/garments";
import GarmentPreview from "@/components/admin/mockup/GarmentPreview";
import { renderMockupBlob } from "@/lib/mockupExport";
import { Upload, Loader2 } from "lucide-react";

// Compact studio used inside the product form: pick garment + colour, drop a
// logo on it, then push the rendered PNG into the product's images.
export default function MockupPanel({ onUse }) {
  const [garmentId, setGarmentId] = useState(GARMENTS[0].id);
  const [colorHex, setColorHex] = useState(GARMENTS[0].colors[0].hex);
  const [logoUrl, setLogoUrl] = useState("");
  const [logoScale, setLogoScale] = useState(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const garment = GARMENTS.find((g) => g.id === garmentId) || GARMENTS[0];
  const colorName = (garment.colors.find((c) => c.hex === colorHex) || garment.colors[0]).name;

  const pickGarment = (g) => {
    setGarmentId(g.id);
    setColorHex(g.colors[0].hex);
  };

  const handleLogo = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setLogoUrl(String(reader.result));
    reader.readAsDataURL(file);
  };

  const apply = async () => {
    if (!logoUrl) {
      setError("Upload a logo first.");
      return;
    }
    setError("");
    setSaving(true);
    try {
      const blob = await renderMockupBlob({ garment, color: colorHex, logoUrl, logoScale });
      const file = new File([blob], "logo-mockup.png", { type: "image/png" });
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      onUse(file_url);
    } catch (e) {
      setError(e?.message || "Could not create the mockup image.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid sm:grid-cols-[190px_1fr] gap-5">
      <div className="bg-[#fafafa] border border-[#e5e7eb] p-2">
        <GarmentPreview garment={garment} color={colorHex} logoUrl={logoUrl} logoScale={logoScale} className="w-full" />
      </div>

      <div className="space-y-3">
        <div>
          <label className="admin-label">Garment</label>
          <div className="flex flex-wrap gap-2">
            {GARMENTS.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => pickGarment(g)}
                className={`px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.15em] border transition-colors ${
                  g.id === garmentId ? "border-accent text-accent" : "border-[#e5e7eb] text-black hover:border-black/30"
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="admin-label">Colour — {colorName}</label>
          <div className="flex flex-wrap gap-1.5">
            {garment.colors.map((c) => (
              <button
                key={c.hex}
                type="button"
                title={c.name}
                onClick={() => setColorHex(c.hex)}
                className={`w-6 h-6 rounded-full border-2 transition-transform ${
                  c.hex === colorHex ? "border-accent scale-110" : "border-[#e5e7eb]"
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
        </div>

        <div>
          <label className="admin-label">Logo</label>
          <label className="cursor-pointer inline-flex items-center gap-2 border border-black/20 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.15em] hover:border-black transition-colors">
            <Upload className="w-3.5 h-3.5" /> {logoUrl ? "Replace Logo" : "Upload Logo"}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              className="hidden"
              onChange={(e) => handleLogo(e.target.files?.[0])}
            />
          </label>
        </div>

        <div>
          <label className="admin-label">Logo Size — {Math.round(logoScale * 100)}%</label>
          <input
            type="range"
            min="0.3"
            max="2"
            step="0.05"
            value={logoScale}
            onChange={(e) => setLogoScale(parseFloat(e.target.value))}
            className="w-full accent-accent"
          />
        </div>

        {error && <p className="text-xs text-red-600">{error}</p>}

        <button
          type="button"
          onClick={apply}
          disabled={saving}
          className="admin-white-text bg-accent text-white px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.15em] hover:bg-accent/90 disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {saving ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Creating…</> : "Add as Product Image"}
        </button>
      </div>
    </div>
  );
}