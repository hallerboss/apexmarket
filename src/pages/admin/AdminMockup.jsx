import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useCategories } from "@/hooks/useCategories";
import { GARMENTS } from "@/components/admin/mockup/garments";
import GarmentPreview from "@/components/admin/mockup/GarmentPreview";
import { renderMockupBlob } from "@/lib/mockupExport";
import { Upload, Loader2, CheckCircle2, ExternalLink } from "lucide-react";

export default function AdminMockup() {
  const { categories } = useCategories();
  const [garmentId, setGarmentId] = useState(GARMENTS[0].id);
  const [colorHex, setColorHex] = useState(GARMENTS[0].colors[0].hex);
  const [logoUrl, setLogoUrl] = useState("");
  const [logoScale, setLogoScale] = useState(1);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [features, setFeatures] = useState("");
  const [stock, setStock] = useState("100");
  const [category, setCategory] = useState("");
  const [creating, setCreating] = useState(false);
  const [saved, setSaved] = useState(null);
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
    reader.onload = () => {
      setLogoUrl(String(reader.result));
      setSaved(null);
    };
    reader.readAsDataURL(file);
  };

  const createProduct = async (e) => {
    e.preventDefault();
    setError("");
    if (!logoUrl) {
      setError("Upload a logo before publishing.");
      return;
    }
    setCreating(true);
    try {
      const blob = await renderMockupBlob({ garment, color: colorHex, logoUrl, logoScale });
      const file = new File([blob], "custom-mockup.png", { type: "image/png" });
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      const bullets = features.split("\n").map((f) => f.trim()).filter(Boolean);
      const product = await base44.entities.Product.create({
        name,
        slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
        price: parseFloat(price) || 0,
        description,
        short_description: bullets.length ? `<ul>${bullets.map((f) => `<li>${f}</li>`).join("")}</ul>` : "",
        category,
        stock: parseInt(stock) || 0,
        images: [file_url],
        status: "published",
      });
      setSaved(product);
    } catch (err) {
      setError(err?.message || "Could not create the product.");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h2 className="display-text text-2xl">Logo Mockup Studio</h2>
        <p className="text-sm text-black/50 mt-1">Drop a logo on a garment, then publish it as a live product.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8 items-start">
        {/* Preview + garment controls */}
        <div className="space-y-4">
          <div className="bg-white border border-[#e5e7eb] p-4">
            <GarmentPreview
              garment={garment}
              color={colorHex}
              logoUrl={logoUrl}
              logoScale={logoScale}
              className="w-full max-w-[420px] mx-auto"
            />
          </div>

          <div className="bg-white border border-[#e5e7eb] p-4 space-y-4">
            <div>
              <label className="admin-label">Garment</label>
              <div className="flex flex-wrap gap-2">
                {GARMENTS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => pickGarment(g)}
                    className={`px-4 py-2 text-xs font-semibold uppercase tracking-[0.15em] border transition-colors ${
                      g.id === garmentId ? "border-accent text-accent" : "border-[#e5e7eb] text-black hover:border-black/30"
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="admin-label">Fabric Colour — {colorName}</label>
              <div className="flex flex-wrap items-center gap-2">
                {garment.colors.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    title={c.name}
                    onClick={() => setColorHex(c.hex)}
                    className={`w-8 h-8 rounded-full border-2 transition-transform ${
                      c.hex === colorHex ? "border-accent scale-110" : "border-[#e5e7eb]"
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
            </div>

            <div>
              <label className="admin-label">Logo</label>
              <div className="flex flex-wrap items-center gap-3">
                <label className="cursor-pointer inline-flex items-center gap-2 border border-black/20 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] hover:border-black transition-colors">
                  <Upload className="w-4 h-4" /> {logoUrl ? "Replace Logo" : "Upload Logo"}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    className="hidden"
                    onChange={(e) => handleLogo(e.target.files?.[0])}
                  />
                </label>
                {logoUrl && (
                  <img src={logoUrl} alt="Uploaded logo" className="h-10 w-auto max-w-[120px] object-contain border border-[#e5e7eb] bg-white p-1" />
                )}
              </div>
              <p className="text-[11px] text-black/50 mt-2">PNG with a transparent background works best.</p>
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
          </div>
        </div>

        {/* Product details */}
        <form onSubmit={createProduct} className="bg-white border border-[#e5e7eb] p-5 space-y-4">
          <h3 className="text-[11px] uppercase tracking-[0.2em] font-semibold">Product Details</h3>

          <div>
            <label className="admin-label">Product Title</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="admin-input"
              placeholder={`Custom ${colorName} ${garment.label}`}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="admin-label">Price ($)</label>
              <input
                required
                type="number"
                step="0.01"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="admin-input"
                placeholder="29.99"
              />
            </div>
            <div>
              <label className="admin-label">Stock</label>
              <input type="number" min="0" value={stock} onChange={(e) => setStock(e.target.value)} className="admin-input" />
            </div>
          </div>

          <div>
            <label className="admin-label">Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="admin-input">
              <option value="">— Select category —</option>
              {categories.map((c) => (
                <option key={c.id} value={c.name}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="admin-label">Description</label>
            <textarea
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="admin-input resize-none"
              placeholder="Describe the fabric, fit and finish…"
            />
          </div>

          <div>
            <label className="admin-label">Features (one per line)</label>
            <textarea
              rows={4}
              value={features}
              onChange={(e) => setFeatures(e.target.value)}
              className="admin-input resize-none"
              placeholder={"100% combed cotton\nRibbed crew neck\nPrinted logo on chest"}
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          {saved && (
            <div className="flex items-start gap-2 border border-green-200 bg-green-50 p-3 text-sm text-green-800">
              <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold">“{saved.name}” is live in the store.</p>
                <a href={`/product/${saved.id}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline mt-1">
                  View product <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={creating}
            className="admin-white-text w-full bg-accent text-white py-3 text-xs font-semibold uppercase tracking-[0.2em] hover:bg-accent/90 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {creating ? <><Loader2 className="w-4 h-4 animate-spin" /> Publishing…</> : "Publish as Live Product"}
          </button>
        </form>
      </div>
    </div>
  );
}