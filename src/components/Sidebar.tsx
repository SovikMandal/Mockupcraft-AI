import React, { useState } from "react";
import { 
  Shirt, 
  Sparkles, 
  Palette, 
  Layers, 
  Coffee, 
  Package, 
  Search, 
  Loader2, 
  ChevronRight,
  Info
} from "lucide-react";
import { MockupTemplate } from "../types";
import { MOCKUP_TEMPLATES } from "../templatesData";

interface SidebarProps {
  currentTemplate: MockupTemplate | null;
  selectedTemplateId: string;
  onSelectTemplate: (template: MockupTemplate) => void;
  onSelectCustomBackdrop: (url: string | null) => void;
  onLogoGeneratedAndSelected: (url: string) => void;
  isLoadingImage: boolean;
  setIsLoadingImage: (loading: boolean) => void;
  onShowNotification: (msg: string, type: "success" | "error" | "info") => void;
}

type TabType = "catalog" | "backdrop" | "logo-designer";

export const Sidebar: React.FC<SidebarProps> = ({
  currentTemplate,
  selectedTemplateId,
  onSelectTemplate,
  onSelectCustomBackdrop,
  onLogoGeneratedAndSelected,
  isLoadingImage,
  setIsLoadingImage,
  onShowNotification,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>("catalog");
  const [filterCategory, setFilterCategory] = useState<string>("all");

  // Backdrop Generation Fields
  const [backdropPrompt, setBackdropPrompt] = useState("");
  const [selectedModelForBackdrop, setSelectedModelForBackdrop] = useState("gemini-2.5-flash-image");
  const [backdropAspect, setBackdropAspect] = useState("3:4");

  // Logo Generation Fields
  const [logoPrompt, setLogoPrompt] = useState("");
  const [selectedModelForLogo, setSelectedModelForLogo] = useState("gemini-2.5-flash-image");

  // Filter templates list
  const filteredTemplates = filterCategory === "all" 
    ? MOCKUP_TEMPLATES 
    : MOCKUP_TEMPLATES.filter(t => t.category === filterCategory);

  const categories = [
    { id: "all", name: "All Products", icon: GridIcon },
    { id: "apparel", name: "Apparel", icon: Shirt },
    { id: "drinkware", name: "Drinkware", icon: Coffee },
    { id: "accessories", name: "Accessories", icon: Package },
  ];

  // Helper empty GridIcon
  function GridIcon(props: any) {
    return (
      <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect width="7" height="7" x="3" y="3" rx="1" />
        <rect width="7" height="7" x="14" y="3" rx="1" />
        <rect width="7" height="7" x="14" y="14" rx="1" />
        <rect width="7" height="7" x="3" y="14" rx="1" />
      </svg>
    );
  }

  // Handle Backdrop Generation
  const handleGenerateBackdrop = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!backdropPrompt.trim()) return;

    setIsLoadingImage(true);
    onShowNotification("AI is crafting your custom mockup scene. Please wait...", "info");

    try {
      const response = await fetch("/api/gemini/generate-backdrop", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: backdropPrompt,
          model: selectedModelForBackdrop,
          aspectRatio: backdropAspect === "3:4" ? "3:4" : "1:1",
        }),
      });

      const data = await response.json();
      if (data.success && data.imageUrl) {
        onSelectCustomBackdrop(data.imageUrl);
        onShowNotification("Custom backdrop mockup scene loaded successfully!", "success");
      } else {
        throw new Error(data.error || "Failed to generate backdrop.");
      }
    } catch (err: any) {
      console.error(err);
      onShowNotification(err.message || "Could not generatebackdrop backdrop. Ensure your API key is correctly authorized.", "error");
    } finally {
      setIsLoadingImage(false);
    }
  };

  // Handle Logo Generation
  const handleGenerateLogo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!logoPrompt.trim()) return;

    setIsLoadingImage(true);
    onShowNotification("AI is designing your branding logo. Creating vector-style asset...", "info");

    try {
      const response = await fetch("/api/gemini/generate-logo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: logoPrompt,
          model: selectedModelForLogo,
          aspectRatio: "1:1"
        }),
      });

      const data = await response.json();
      if (data.success && data.imageUrl) {
        onLogoGeneratedAndSelected(data.imageUrl);
        onShowNotification("Logo designed and applied to stage successfully!", "success");
      } else {
        throw new Error(data.error || "Failed to generate logo.");
      }
    } catch (err: any) {
      console.error(err);
      onShowNotification(err.message || "Design generation failed. Check key privileges in settings.", "error");
    } finally {
      setIsLoadingImage(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white border-r border-gray-150 overflow-hidden">
      {/* Sidebar Tabs */}
      <div className="flex border-b border-gray-150 bg-gray-50/50">
        <button
          onClick={() => setActiveTab("catalog")}
          className={`flex-1 py-3 px-4 text-xs font-semibold flex items-center justify-center gap-1.5 border-b-2 transition-all ${
            activeTab === "catalog"
              ? "border-gray-900 text-gray-900 bg-white"
              : "border-transparent text-gray-500 hover:text-gray-900 hover:bg-gray-100/40"
          }`}
        >
          <Shirt className="w-3.5 h-3.5" />
          <span>Products</span>
        </button>
        <button
          onClick={() => setActiveTab("backdrop")}
          className={`flex-1 py-3 px-4 text-xs font-semibold flex items-center justify-center gap-1.5 border-b-2 transition-all ${
            activeTab === "backdrop"
              ? "border-gray-900 text-gray-900 bg-white"
              : "border-transparent text-gray-500 hover:text-gray-900 hover:bg-gray-100/40"
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>AI Scene</span>
        </button>
        <button
          onClick={() => setActiveTab("logo-designer")}
          className={`flex-1 py-3 px-4 text-xs font-semibold flex items-center justify-center gap-1.5 border-b-2 transition-all ${
            activeTab === "logo-designer"
              ? "border-gray-900 text-gray-900 bg-white"
              : "border-transparent text-gray-500 hover:text-gray-900 hover:bg-gray-100/40"
          }`}
        >
          <Palette className="w-3.5 h-3.5" />
          <span>AI Logo</span>
        </button>
      </div>

      {/* Tabs Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {/* TAB 1: Catalog */}
        {activeTab === "catalog" && (
          <div className="flex flex-col h-full space-y-4">
            <div>
              <h3 className="text-sm font-bold text-gray-950">Select Base Mockup</h3>
              <p className="text-xs text-gray-500 mt-0.5">Pick a professional product template shown below to apply your graphics.</p>
            </div>

            {/* Categories filters */}
            <div className="flex flex-wrap gap-1.5 pb-2">
              {categories.map((c) => {
                const Icon = c.icon;
                return (
                  <button
                    key={c.id}
                    onClick={() => setFilterCategory(c.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all ${
                      filterCategory === c.id
                        ? "bg-gray-900 text-white shadow-sm"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    <Icon className="w-3 h-3" />
                    <span>{c.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Templates List Grid */}
            <div className="grid grid-cols-2 gap-3 pb-8">
              {filteredTemplates.map((item) => {
                const isSelected = selectedTemplateId === item.id;
                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      onSelectCustomBackdrop(null); // click prefab template clears custom backend backdrop
                      onSelectTemplate(item);
                    }}
                    className={`cursor-pointer group flex flex-col rounded-xl border overflow-hidden bg-white shadow-sm transition-all hover:scale-[1.02] hover:shadow-md ${
                      isSelected 
                        ? "border-gray-900 ring-2 ring-gray-900/10 bg-gray-50/20" 
                        : "border-gray-150 hover:border-gray-300"
                    }`}
                  >
                    <div className="relative aspect-square w-full bg-gray-50 overflow-hidden border-b border-gray-100">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        referrerPolicy="no-referrer"
                      />
                      {isSelected && (
                        <div className="absolute top-2 right-2 px-1.5 py-0.5 bg-gray-900 text-white text-[8px] font-sans font-bold tracking-wider rounded uppercase">
                          Active
                        </div>
                      )}
                    </div>
                    <div className="p-2.5 flex flex-col flex-1 justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-gray-900 line-clamp-1">{item.name}</h4>
                        <p className="text-[10px] text-gray-500 mt-1 line-clamp-2 leading-tight">
                          {item.description}
                        </p>
                      </div>
                      <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-gray-50">
                        <span className="text-[9px] font-semibold text-gray-400 capitalize px-1.5 py-0.5 bg-gray-100 rounded">
                          {item.category}
                        </span>
                        <ChevronRight className="w-3 h-3 text-gray-450 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: AI Custom Backdrop Generator */}
        {activeTab === "backdrop" && (
          <form onSubmit={handleGenerateBackdrop} className="space-y-4">
            <div>
              <h3 className="text-sm font-bold text-gray-950 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
                <span>AI Scene Stager</span>
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Generate a completely custom product backdrop using Gemini. Keep empty spacing in the center for branding overlay.
              </p>
            </div>

            {/* Textarea prompt */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-700">Describe the Mockup Setting</label>
              <textarea
                value={backdropPrompt}
                onChange={(e) => setBackdropPrompt(e.target.value)}
                placeholder="e.g., A ceramic mug placed on a quiet cafe garden table lined with wild plants, warm afternoon sun, elegant long shadows, blurred backdrop"
                className="w-full text-xs p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 h-28 resize-none placeholder-gray-400 text-gray-800 leading-normal bg-gray-50/50 shadow-inner"
                maxLength={450}
              />
              <span className="text-[9px] text-gray-400 block text-right mt-0.5">
                {450 - backdropPrompt.length} characters remaining
              </span>
            </div>

            {/* Preset prompt helper suggestions */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">Prompt Shortcuts</label>
              <div className="flex flex-wrap gap-1">
                {[
                  "Folded unisex white t-shirt on a dark minimalist concrete floor",
                  "Ceramic coffee cup next to a MacBook on clean light wood desk",
                  "Canvas cloth bag hanging on rustic wooden door frame with sunbeam",
                  "A sleek silver water flask on dry mountain rock, misty moody morning"
                ].map((preset, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setBackdropPrompt(preset)}
                    className="text-[10px] border border-gray-150 hover:border-gray-400 bg-white hover:bg-gray-50 text-gray-600 rounded-md py-1 px-2 text-left line-clamp-1 transition-colors"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            {/* Model Configuration Selector */}
            <div className="space-y-3 pt-2 border-t border-gray-100">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-gray-600">Model Selector</label>
                  <select
                    value={selectedModelForBackdrop}
                    onChange={(e) => setSelectedModelForBackdrop(e.target.value)}
                    className="w-full text-[11px] p-2 bg-white border border-gray-200 rounded-md focus:outline-none text-gray-700 font-medium"
                  >
                    <option value="gemini-2.5-flash-image">Gemini 2.5 Flash Image</option>
                    <option value="gemini-3.1-flash-image">Gemini 3.1 Flash Image (Paid Key)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-gray-600">Aspect Ratio</label>
                  <select
                    value={backdropAspect}
                    onChange={(e) => setBackdropAspect(e.target.value)}
                    className="w-full text-[11px] p-2 bg-white border border-gray-200 rounded-md focus:outline-none text-gray-700 font-medium"
                  >
                    <option value="1:1">1:1 Square (Cap/Bottle)</option>
                    <option value="3:4">3:4 Portrait (Default)</option>
                  </select>
                </div>
              </div>

              <div className="bg-amber-50 rounded-lg p-2.5 flex items-start gap-2 border border-amber-100">
                <Info className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                <p className="text-[10px] text-amber-800 leading-normal">
                  Generation takes 5-10 seconds. Formulate your prompt to describe the scene, and let the AI generate an eye-catching background canvas!
                </p>
              </div>
            </div>

            {/* Submit Trigger */}
            <button
              type="submit"
              disabled={isLoadingImage || !backdropPrompt.trim()}
              className="w-full bg-gray-950 text-white rounded-lg py-2.5 px-4 font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-gray-800 disabled:bg-gray-200 disabled:text-gray-400 shadow-md transition-all active:scale-[0.98]"
            >
              {isLoadingImage ? (
                <>
                  <Loader2 className="w-4.5 h-4.5 animate-spin" />
                  <span>Staging Cozy Scene...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>Generate AI Backdrop mockup</span>
                </>
              )}
            </button>
          </form>
        )}

        {/* TAB 3: AI Brand Logo Creator */}
        {activeTab === "logo-designer" && (
          <form onSubmit={handleGenerateLogo} className="space-y-4">
            <div>
              <h3 className="text-sm font-bold text-gray-950 flex items-center gap-1.5">
                <Palette className="w-4 h-4 text-emerald-500" />
                <span>AI Branding Architect</span>
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                No logo yet? Ask the Gemini image model to draw a logo asset suited on a white backdrop, then drop it on the product preview.
              </p>
            </div>

            {/* Prompt concept */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-700">Explain your Logo Concept</label>
              <textarea
                value={logoPrompt}
                onChange={(e) => setLogoPrompt(e.target.value)}
                placeholder="e.g., A minimalist badge featuring a soaring eagle, geometric lines, modern tech look"
                className="w-full text-xs p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 h-24 resize-none placeholder-gray-400 text-gray-800 leading-normal bg-gray-50/50 shadow-inner"
                maxLength={300}
              />
              <span className="text-[9px] text-gray-400 block text-right mt-0.5">
                {300 - logoPrompt.length} characters remaining
              </span>
            </div>

            {/* Quick Suggestions for Logo styles */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">Style Suggestions</label>
              <div className="flex flex-wrap gap-1">
                {[
                  "Cozy indie coffee company rustic circular badge",
                  "Sleek organic bakery retro wheat icon, flat art",
                  "Futuristic glowing cybernetic mountain logo emblem",
                  "Playful hand-drawn cute boba cup graphic logo"
                ].map((s, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setLogoPrompt(s)}
                    className="text-[10px] border border-gray-150 hover:border-gray-400 bg-white hover:bg-gray-50 text-gray-600 rounded-md py-1 px-2 text-left line-clamp-1 transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Model Choice */}
            <div className="space-y-1 pt-2 border-t border-gray-150">
              <label className="text-[10px] font-semibold text-gray-600">Model Selector</label>
              <select
                value={selectedModelForLogo}
                onChange={(e) => setSelectedModelForLogo(e.target.value)}
                className="w-full text-[11px] p-2 bg-white border border-gray-200 rounded-md focus:outline-none text-gray-700 font-medium"
              >
                <option value="gemini-2.5-flash-image">Gemini 2.5 Flash Image</option>
                <option value="gemini-3.1-flash-image">Gemini 3.1 Flash Image (Paid Key)</option>
              </select>
            </div>

            {/* Note */}
            <div className="text-[10px] text-gray-500 bg-gray-50 rounded-lg p-2.5 leading-normal">
              Note: Generated logos will automatically have flat white backdrops which you can blend instantly onto fabrics using the <b>Multiply</b> overlay mode in our editor!
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoadingImage || !logoPrompt.trim()}
              className="w-full bg-gray-950 text-white rounded-lg py-2.5 px-4 font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-gray-800 disabled:bg-gray-200 disabled:text-gray-400 shadow-md transition-all active:scale-[0.98]"
            >
              {isLoadingImage ? (
                <>
                  <Loader2 className="w-4.5 h-4.5 animate-spin" />
                  <span>Drafting Signature Mark...</span>
                </>
              ) : (
                <>
                  <Palette className="w-4 h-4 text-emerald-400" />
                  <span>Generate Logo Asset</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
