import React from "react";
import { 
  Upload, 
  RotateCw, 
  Eye, 
  Sliders, 
  SlidersHorizontal, 
  EyeOff, 
  RefreshCcw,
  Tag, 
  Sparkles,
  Pipette
} from "lucide-react";
import { BlendMode } from "../types";

interface ToolbarProps {
  logoUrl: string | null;
  logoX: number;
  logoY: number;
  logoScale: number;
  logoRotation: number;
  logoOpacity: number;
  logoBlendMode: BlendMode;
  logoColorMode: "original" | "white" | "black" | "custom";
  logoCustomColor: string;
  logoSkewX: number;
  logoSkewY: number;
  showSafeZone: boolean;
  onUpdateLogoUrl: (url: string | null) => void;
  onUpdateLogoParams: (params: {
    scale?: number;
    rotation?: number;
    opacity?: number;
    blendMode?: BlendMode;
    colorMode?: "original" | "white" | "black" | "custom";
    customColor?: string;
    skewX?: number;
    skewY?: number;
    x?: number;
    y?: number;
  }) => void;
  onToggleSafeZone: () => void;
  onResetLogoCoords: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  logoUrl,
  logoX,
  logoY,
  logoScale,
  logoRotation,
  logoOpacity,
  logoBlendMode,
  logoColorMode,
  logoCustomColor,
  logoSkewX,
  logoSkewY,
  showSafeZone,
  onUpdateLogoUrl,
  onUpdateLogoParams,
  onToggleSafeZone,
  onResetLogoCoords,
}) => {
  // Handle file uploads
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        onUpdateLogoUrl(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const blendInfoText = {
    normal: "Standard alpha overlay. Good for transparent PNG/SVG files.",
    multiply: "Perfect for light mockups: hides white, maps shadows. Fabric texture shines through!",
    screen: "Perfect for dark mockups: hides black, highlights white graphics.",
    overlay: "Contrast-enhancing warp blend. Good for creative patterns.",
    "color-burn": "Intensifies fabric color behind logo. Gives ink-soaked look.",
    darken: "Only renders pixels darker than the target product.",
    lighten: "Only renders pixels lighter than the target product.",
    difference: "Inverts colors relative to product background."
  };

  return (
    <div className="flex flex-col space-y-5 bg-white p-5 border border-gray-150 rounded-2xl shadow-sm h-full overflow-y-auto max-h-[85vh] prose prose-sm md:max-h-none">
      {/* SECTION 1: Brand Logo File Uploader */}
      <div className="space-y-2.5">
        <label className="text-xs font-bold text-gray-900 block tracking-wide uppercase">
          Step 1: Upload Brand Logo
        </label>
        
        {logoUrl ? (
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-150">
            <div className="w-12 h-12 bg-white rounded-lg border border-gray-100 flex items-center justify-center p-1 relative overflow-hidden group">
              <img
                src={logoUrl}
                alt="Active logo preview"
                className="max-w-full max-h-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="flex-1 min-w-0">
              <h5 className="text-xs font-bold text-gray-800 truncate">Active branding logo</h5>
              <p className="text-[10px] text-gray-500 mt-0.5">Asset loaded & active</p>
            </div>
            <button
              onClick={() => onUpdateLogoUrl(null)}
              className="text-[10px] text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 rounded-md py-1 px-2 font-semibold transition"
            >
              Clear
            </button>
          </div>
        ) : (
          <div className="relative">
            <input
              type="file"
              id="logo-image-upload"
              accept=".png,.jpeg,.jpg,.svg"
              onChange={handleFileUpload}
              className="hidden"
            />
            <label
              htmlFor="logo-image-upload"
              className="flex flex-col items-center justify-center border-2 border-dashed border-gray-150 hover:border-gray-300 rounded-xl py-6 px-4 bg-gray-50 hover:bg-gray-100/40 cursor-pointer text-center transition-all group"
            >
              <Upload className="w-8 h-8 text-gray-400 group-hover:text-gray-950 mb-2 transition-transform duration-300 group-hover:-translate-y-0.5" />
              <span className="text-xs font-bold text-gray-800">Browse device image</span>
              <span className="text-[10.5px] text-gray-500 mt-1">Supports PNG, SVG, JPEG</span>
            </label>
          </div>
        )}
      </div>

      {/* SECTION 2: Logo Graphics Customization */}
      {logoUrl && (
        <>
          <div className="border-t border-gray-100 pt-4 space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-gray-900 tracking-wide uppercase">
                Step 2: Adjust Placement
              </label>
              <button
                type="button"
                onClick={onResetLogoCoords}
                className="text-[10px] text-gray-650 hover:text-gray-950 flex items-center gap-1 font-semibold"
              >
                <RefreshCcw className="w-3 h-3" />
                <span>Reset Placement</span>
              </button>
            </div>

            {/* Scale, Rotate, Opacity, Skews */}
            <div className="space-y-4">
              {/* Logo Scale */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <span 
                    className="text-xs font-semibold text-gray-700 cursor-pointer flex items-center gap-1"
                    onDoubleClick={() => onUpdateLogoParams({ scale: 40 })}
                    title="Double-click to reset to 40%"
                  >
                    Scale Size
                  </span>
                  <span className="text-[11px] font-mono font-medium text-gray-500 bg-gray-50 px-1.5 py-0.5 rounded border border-gray-100">
                    {logoScale}%
                  </span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="150"
                  value={logoScale}
                  onChange={(e) => onUpdateLogoParams({ scale: parseInt(e.target.value) })}
                  className="w-full h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-gray-950"
                />
              </div>

              {/* Logo Rotation */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <span 
                    className="text-xs font-semibold text-gray-700 cursor-pointer flex items-center gap-1"
                    onDoubleClick={() => onUpdateLogoParams({ rotation: 0 })}
                    title="Double-click to reset to 0°"
                  >
                    Angle Rotation
                  </span>
                  <span className="text-[11px] font-mono font-medium text-gray-500 bg-gray-50 px-1.5 py-0.5 rounded border border-gray-100">
                    {logoRotation}°
                  </span>
                </div>
                <input
                  type="range"
                  min="-180"
                  max="180"
                  value={logoRotation}
                  onChange={(e) => onUpdateLogoParams({ rotation: parseInt(e.target.value) })}
                  className="w-full h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-gray-950"
                />
              </div>

              {/* Logo Opacity */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <span 
                    className="text-xs font-semibold text-gray-700 cursor-pointer"
                    onDoubleClick={() => onUpdateLogoParams({ opacity: 1 })}
                    title="Double-click to set 100%"
                  >
                    Blend Opacity
                  </span>
                  <span className="text-[11px] font-mono font-medium text-gray-500 bg-gray-50 px-1.5 py-0.5 rounded border border-gray-100">
                    {Math.round(logoOpacity * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="100"
                  value={logoOpacity * 100}
                  onChange={(e) => onUpdateLogoParams({ opacity: parseInt(e.target.value) / 100 })}
                  className="w-full h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-gray-950"
                />
              </div>

              {/* Alignment Grids display info */}
              <div className="grid grid-cols-2 gap-2 text-[10.5px] bg-gray-50 p-2.5 rounded-lg border border-gray-100 font-medium text-gray-600">
                <span>Left Position: <b>{logoX}%</b></span>
                <span>Top Position: <b>{logoY}%</b></span>
              </div>
            </div>
          </div>

          {/* SECTION 3: Blend modes & Color mapping filters */}
          <div className="border-t border-gray-100 pt-4 space-y-4">
            <label className="text-xs font-bold text-gray-900 block tracking-wide uppercase">
              Step 3: Texture Blend & Coloring
            </label>

            {/* Blend Modes */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-700 block">Fabric Blend Mode</label>
              <select
                value={logoBlendMode}
                onChange={(e) => onUpdateLogoParams({ blendMode: e.target.value as BlendMode })}
                className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 text-gray-700 font-semibold"
              >
                <option value="normal">Normal Overlaid</option>
                <option value="multiply">Multiply (Removes white / fabrics shine)</option>
                <option value="screen">Screen (Removes black / white hood looks)</option>
                <option value="overlay">Overlay (Enhanced high dynamic colors)</option>
                <option value="color-burn">Color Burn (Deep dark stain)</option>
                <option value="darken">Darken pixels</option>
                <option value="lighten">Lighten pixels</option>
              </select>
              <p className="text-[10px] text-gray-500 mt-1 leading-normal italic bg-blue-50/50 text-blue-800 p-2 rounded-md">
                {blendInfoText[logoBlendMode]}
              </p>
            </div>

            {/* Graphic Color Overrides */}
            <div className="space-y-2.5">
              <label className="text-xs font-semibold text-gray-700 block">Color Mapping Override</label>
              
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { id: "original", label: "Original" },
                  { id: "white", label: "All White" },
                  { id: "black", label: "All Black" },
                  { id: "custom", label: "Custom" },
                ].map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => onUpdateLogoParams({ colorMode: mode.id as any })}
                    className={`text-[10px] py-2 px-1 rounded-md border font-semibold text-center transition ${
                      logoColorMode === mode.id
                        ? "bg-gray-900 border-gray-900 text-white shadow-sm"
                        : "bg-white border-gray-200 hover:border-gray-300 text-gray-650"
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>

              {/* Render custom color picker if custom tint is used */}
              {logoColorMode === "custom" && (
                <div className="flex items-center gap-3 p-2 border border-gray-150 rounded-lg bg-gray-50/50 animate-fadeIn">
                  <div className="relative w-8 h-8 rounded border border-gray-200 overflow-hidden shrink-0">
                    <input
                      type="color"
                      value={logoCustomColor}
                      onChange={(e) => onUpdateLogoParams({ customColor: e.target.value })}
                      className="absolute inset-0 w-full h-full scale-150 cursor-pointer pointer-events-auto"
                    />
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[10.5px] font-semibold text-gray-750 flex items-center gap-1">
                      <Pipette className="w-3 h-3 text-gray-450" />
                      Overlay color hex
                    </span>
                    <input
                      type="text"
                      value={logoCustomColor}
                      onChange={(e) => onUpdateLogoParams({ customColor: e.target.value })}
                      placeholder="#ff0000"
                      className="text-xs font-mono px-1 pb-0.5 border-b border-gray-200 focus:outline-none w-20 uppercase bg-transparent text-gray-800"
                      maxLength={7}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Advanced Skew / Perspective warping */}
            <div className="space-y-3 pt-2 border-t border-gray-50">
              <label className="text-[11px] font-bold tracking-wider text-gray-500 uppercase block">
                Advanced Perspective Warp
              </label>
              
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-[10px] font-medium text-gray-650">Skew X</span>
                    <span className="text-[10px] font-mono text-gray-500">{logoSkewX}°</span>
                  </div>
                  <input
                    type="range"
                    min="-45"
                    max="45"
                    value={logoSkewX}
                    onChange={(e) => onUpdateLogoParams({ skewX: parseInt(e.target.value) })}
                    className="w-full h-1 bg-gray-150 appearance-none cursor-pointer accent-gray-650"
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-[10px] font-medium text-gray-650">Skew Y</span>
                    <span className="text-[10px] font-mono text-gray-500">{logoSkewY}°</span>
                  </div>
                  <input
                    type="range"
                    min="-45"
                    max="45"
                    value={logoSkewY}
                    onChange={(e) => onUpdateLogoParams({ skewY: parseInt(e.target.value) })}
                    className="w-full h-1 bg-gray-150 appearance-none cursor-pointer accent-gray-650"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 4: Toggle helpers */}
          <div className="border-t border-gray-100 pt-4 flex justify-between items-center">
            <span className="text-xs font-bold text-gray-900 tracking-wide uppercase">
              Staging Helpers
            </span>
            <button
              type="button"
              onClick={onToggleSafeZone}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10.5px] font-semibold transition ${
                showSafeZone
                  ? "bg-sky-50 text-sky-700 border border-sky-100"
                  : "bg-gray-100 text-gray-600 border border-transparent"
              }`}
            >
              {showSafeZone ? (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  <span>Hide Print Zone Bounds</span>
                </>
              ) : (
                <>
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>Display Print Zone Bounds</span>
                </>
              )}
            </button>
          </div>
        </>
      )}
    </div>
  );
};
