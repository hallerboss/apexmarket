import { useState, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { Sparkles, Loader2, Check, X } from "lucide-react";

export default function FieldAIButton({ type, imageUrl, productName, productDescription, onSelect, label }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [options, setOptions] = useState([]);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const ref = useRef(null);

  const generate = async () => {
    if ((type === "title" || type === "short_description") && !imageUrl) {
      setOpen(true);
      setNotice("Upload a product image first, then use AI.");
      setOptions([]);
      setError(null);
      return;
    }
    setOpen(true);
    setLoading(true);
    setOptions([]);
    setNotice(null);
    setError(null);
    try {
      const res = await base44.functions.invoke("generateProductField", {
        type,
        image_url: imageUrl,
        product_name: productName,
        product_description: productDescription,
      });
      const d = res.data?.result || {};
      if (type === "title" || type === "seo_title") {
        setOptions(d.titles || []);
      } else if (type === "meta_description") {
        setOptions(d.descriptions || []);
      } else if (type === "focus_keywords") {
        setOptions(d.keywords || []);
      } else if (type === "short_description") {
        if (d.features_html) {
          setOptions([d.features_html]);
        }
      } else if (type === "description") {
        if (d.description_html) {
          setOptions([d.description_html]);
        }
      }
    } catch (err) {
      const raw = err?.response?.data?.error || err?.message || "AI generation failed";
      const outOfCredits = err?.response?.status === 402 || /\b402\b/.test(String(raw));
      setError(
        outOfCredits
          ? "AI features are paused — this workspace has run out of integration credits. They reset on 2027-01-01, or upgrade the plan to use them now."
          : raw
      );
    } finally {
      setLoading(false);
    }
  };

  const pick = (val) => {
    setSelected(val);
    onSelect(val);
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={generate}
        className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-accent border border-accent/30 px-2 py-1 rounded hover:bg-accent hover:text-white transition-colors"
      >
        <Sparkles className="w-3 h-3" /> {label || "AI"}
      </button>
      {open && (
        <div className="absolute top-full right-0 mt-1 z-50 w-80 max-h-80 overflow-y-auto bg-white border border-[#e5e7eb] shadow-xl rounded-lg">
          <div className="flex items-center justify-between px-3 py-2 border-b border-[#e5e7eb] bg-[#fafafa] sticky top-0">
            <span className="text-[10px] font-bold uppercase tracking-wide text-accent flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> AI Suggestions
            </span>
            <button type="button" onClick={() => setOpen(false)} className="text-black/40 hover:text-black">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          {loading ? (
            <div className="p-6 flex items-center justify-center">
              <Loader2 className="w-5 h-5 animate-spin text-accent" />
            </div>
          ) : error ? (
            <div className="p-4 text-xs text-red-600 text-center">{error}</div>
          ) : notice ? (
            <div className="p-4 text-xs text-amber-600 text-center">{notice}</div>
          ) : options.length === 0 ? (
            <div className="p-4 text-xs text-black/40 text-center">No options generated.</div>
          ) : (
            <div className="divide-y divide-[#eef0f2]">
              {options.map((opt, i) => (
                <button
                  type="button"
                  key={i}
                  onClick={() => pick(opt)}
                  className={`w-full text-left px-3 py-2.5 text-xs hover:bg-accent/5 transition-colors flex items-start gap-2 ${
                    selected === opt ? "bg-accent/10" : ""
                  }`}
                >
                  {selected === opt ? (
                    <Check className="w-3.5 h-3.5 text-accent shrink-0 mt-0.5" />
                  ) : (
                    <span className="w-3.5 text-black/30 shrink-0 mt-0.5">{i + 1}.</span>
                  )}
                  <span className="text-black/80">
                    {type === "short_description" || type === "description" ? <span dangerouslySetInnerHTML={{ __html: opt }} /> : opt}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}