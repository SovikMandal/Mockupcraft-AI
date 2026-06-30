import React, { useRef, useState, useEffect } from "react";
import { Move, RefreshCw, Layers, ShieldCheck } from "lucide-react";
import { MockupTemplate, BlendMode } from "../types";

interface CanvasStageProps {
  template: MockupTemplate | null;
  customBackdrop: string | null;
  logoUrl: string | null;
  logoX: number; // percentage
  logoY: number; // percentage
  logoScale: number; // 5 - 150
  logoRotation: number; // -180 - 180
  logoOpacity: number; // 0 - 1
  logoBlendMode: BlendMode;
  logoColorMode: "original" | "white" | "black" | "custom";
  logoCustomColor: string;
  logoSkewX: number;
  logoSkewY: number;
  showSafeZone: boolean;
  onUpdateLogoCoords: (x: number, y: number) => void;
  onExportPreview: (callback: (dataUrl: string) => void) => void;
  onUpdateLogoParams: (params: { scale?: number; rotation?: number }) => void;
}

export const CanvasStage: React.FC<CanvasStageProps> = ({
  template,
  customBackdrop,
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
  onUpdateLogoCoords,
  onExportPreview,
  onUpdateLogoParams,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLImageElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [logoCoordsStart, setLogoCoordsStart] = useState({ x: 0, y: 0 });
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });

  // Update container size on mount/resize for percentage translation
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        setStageSize({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight,
        });
      }
    };
    handleResize();
    const observer = new ResizeObserver(handleResize);
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [template, customBackdrop]);

  // Handle Dragging Logic
  const handleStartDrag = (e: React.MouseEvent | React.TouchEvent) => {
    if (!logoUrl || !containerRef.current) return;
    e.preventDefault();
    setIsDragging(true);

    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;

    setDragStart({ x: clientX, y: clientY });
    setLogoCoordsStart({ x: logoX, y: logoY });
  };

  useEffect(() => {
    const handleDragMove = (e: MouseEvent | TouchEvent) => {
      if (!isDragging || !containerRef.current) return;

      const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
      const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;

      const dx = clientX - dragStart.x;
      const dy = clientY - dragStart.y;

      // Convert pixel delta to percentage
      const rect = containerRef.current.getBoundingClientRect();
      const pX = (dx / rect.width) * 100;
      const pY = (dy / rect.height) * 100;

      // Constrain inside bounds with simple clamping
      let nextX = Math.round(logoCoordsStart.x + pX);
      let nextY = Math.round(logoCoordsStart.y + pY);

      nextX = Math.max(0, Math.min(100, nextX));
      nextY = Math.max(0, Math.min(100, nextY));

      onUpdateLogoCoords(nextX, nextY);
    };

    const handleDragEnd = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      window.addEventListener("mousemove", handleDragMove);
      window.addEventListener("mouseup", handleDragEnd);
      window.addEventListener("touchmove", handleDragMove, { passive: false });
      window.addEventListener("touchend", handleDragEnd);
    }

    return () => {
      window.removeEventListener("mousemove", handleDragMove);
      window.removeEventListener("mouseup", handleDragEnd);
      window.removeEventListener("touchmove", handleDragMove);
      window.removeEventListener("touchend", handleDragEnd);
    };
  }, [isDragging, dragStart, logoCoordsStart, logoX, logoY, onUpdateLogoCoords]);

  // Handle canvas compositing and exporting previews
  useEffect(() => {
    onExportPreview((callback) => {
      if (!containerRef.current) {
        console.error("No canvas container found for composite.");
        return;
      }

      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const bgImg = new Image();
      bgImg.crossOrigin = "anonymous";
      bgImg.src = customBackdrop || template?.image || "";

      bgImg.onload = () => {
        canvas.width = bgImg.naturalWidth;
        canvas.height = bgImg.naturalHeight;

        // Draw backdrop
        ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);

        if (logoUrl) {
          const lImg = new Image();
          lImg.crossOrigin = "anonymous";
          lImg.src = logoUrl;

          lImg.onload = () => {
            ctx.save();
            
            // Calculate pixel offsets matching percentage coordinates
            const targetX = (logoX / 100) * canvas.width;
            const targetY = (logoY / 100) * canvas.height;

            // Compute sizes based on scale and container ratio
            const scaleFactor = (logoScale / 100);
            
            // Standard bounding area calculation relative to backdrop size
            const baseLogoWidth = canvas.width * 0.3; // Default logo holds 30% of canvas width max
            const logoWidth = baseLogoWidth * scaleFactor;
            const logoHeight = (lImg.naturalHeight / lImg.naturalWidth) * logoWidth;

            // Go to position and apply transformations (rotate, scale, skew)
            ctx.translate(targetX, targetY);
            ctx.rotate((logoRotation * Math.PI) / 180);

            // Blend Mode mapping
            if (logoBlendMode !== "normal") {
              ctx.globalCompositeOperation = logoBlendMode === "color-burn" ? "color-burn" : logoBlendMode;
            }
            
            ctx.globalAlpha = logoOpacity;

            // Apply filters to canvas if colorMode matches
            if (logoColorMode === "white") {
              // Draw monochrome white using source-in compositing trick
              const tempCanvas = document.createElement("canvas");
              tempCanvas.width = logoWidth;
              tempCanvas.height = logoHeight;
              const tCtx = tempCanvas.getContext("2d");
              if (tCtx) {
                tCtx.drawImage(lImg, 0, 0, logoWidth, logoHeight);
                tCtx.globalCompositeOperation = "source-in";
                tCtx.fillStyle = "#ffffff";
                tCtx.fillRect(0, 0, logoWidth, logoHeight);
                ctx.drawImage(tempCanvas, -logoWidth / 2, -logoHeight / 2);
              }
            } else if (logoColorMode === "black") {
              const tempCanvas = document.createElement("canvas");
              tempCanvas.width = logoWidth;
              tempCanvas.height = logoHeight;
              const tCtx = tempCanvas.getContext("2d");
              if (tCtx) {
                tCtx.drawImage(lImg, 0, 0, logoWidth, logoHeight);
                tCtx.globalCompositeOperation = "source-in";
                tCtx.fillStyle = "#000000";
                tCtx.fillRect(0, 0, logoWidth, logoHeight);
                ctx.drawImage(tempCanvas, -logoWidth / 2, -logoHeight / 2);
              }
            } else if (logoColorMode === "custom") {
              const tempCanvas = document.createElement("canvas");
              tempCanvas.width = logoWidth;
              tempCanvas.height = logoHeight;
              const tCtx = tempCanvas.getContext("2d");
              if (tCtx) {
                tCtx.drawImage(lImg, 0, 0, logoWidth, logoHeight);
                tCtx.globalCompositeOperation = "source-in";
                tCtx.fillStyle = logoCustomColor || "#ffffff";
                tCtx.fillRect(0, 0, logoWidth, logoHeight);
                ctx.drawImage(tempCanvas, -logoWidth / 2, -logoHeight / 2);
              }
            } else {
              // Regular image draw
              ctx.drawImage(lImg, -logoWidth / 2, -logoHeight / 2, logoWidth, logoHeight);
            }

            ctx.restore();
            callback(canvas.toDataURL("image/png"));
          };
          
          lImg.onerror = () => {
            // Callback even with just background as fallback
            callback(canvas.toDataURL("image/png"));
          };
        } else {
          callback(canvas.toDataURL("image/png"));
        }
      };
      
      bgImg.onerror = () => {
        console.error("Failed to load composite background image.");
      };
    });
  }, [
    template,
    customBackdrop,
    logoUrl,
    logoX,
    logoY,
    logoScale,
    logoRotation,
    logoOpacity,
    logoBlendMode,
    logoColorMode,
    logoCustomColor,
    onExportPreview
  ]);

  // Compute CSS filter for logo color overlay options on frontend
  const getLogoFilter = () => {
    if (logoColorMode === "white") {
      return "brightness(0) invert(1)";
    }
    if (logoColorMode === "black") {
      return "brightness(0)";
    }
    if (logoColorMode === "custom") {
      // Approximate filter representation or using direct mix-blend-mode container color overlay
      return "none";
    }
    return "none";
  };

  const currentBackdropUrl = customBackdrop || template?.image || "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1000&q=85";

  // Translate blend modes to tailwind/CSS class values
  const blendModeClassMap: Record<BlendMode, string> = {
    normal: "",
    multiply: "mix-blend-multiply",
    screen: "mix-blend-screen",
    overlay: "mix-blend-overlay",
    "color-burn": "mix-blend-color-burn",
    darken: "mix-blend-darken",
    lighten: "mix-blend-lighten",
    difference: "mix-blend-difference",
  };

  return (
    <div className="flex flex-col items-center justify-center h-full w-full">
      {/* Workspace Display Card */}
      <div 
        id="workbench-stage"
        className="relative aspect-[3/4] md:aspect-square w-full max-w-lg md:max-w-xl bg-gray-50 border border-gray-100 rounded-2xl shadow-xl overflow-hidden group select-none transition-all duration-300"
      >
        {/* Main Background Image */}
        <img
          key={currentBackdropUrl}
          src={currentBackdropUrl}
          alt={template?.name || "Mockup Backdrop"}
          className="w-full h-full object-cover pointer-events-none"
          referrerPolicy="no-referrer"
        />

        {/* Backdrop attribution/indicator */}
        <div className="absolute top-4 left-4 z-10 px-3 py-1.5 bg-black/65 backdrop-blur-md rounded-full text-xs font-medium text-white flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>{template ? template.name : "Custom AI Backdrop"}</span>
        </div>

        {/* Printable/Safe Zone Guidelines overlay */}
        {showSafeZone && template && (
          <div
            className="absolute border border-dashed border-sky-400 bg-sky-400/5 rounded-md pointer-events-none transition-all duration-300"
            style={{
              left: `${template.defaultX - template.printableAreaWidth / 2}%`,
              top: `${template.defaultY - template.printableAreaHeight / 2}%`,
              width: `${template.printableAreaWidth}%`,
              height: `${template.printableAreaHeight}%`,
              transform: "translate(0, 0)",
            }}
          >
            <div className="absolute top-1 left-1.5 px-1 bg-sky-500/80 rounded-[3px] text-[8px] tracking-wider font-mono text-white uppercase font-bold">
              Print Zone
            </div>
          </div>
        )}

        {/* Absolute Container mirroring stage dimensions for placement math */}
        <div 
          ref={containerRef}
          className="absolute inset-0 w-full h-full"
        >
          {/* Layered Interactive Logo Wrapper */}
          {logoUrl ? (
            <div
              className={`absolute cursor-move touch-none group/logo ${isDragging ? "ring-2 ring-sky-400/60 ring-offset-1 rounded-sm" : "hover:ring-1 hover:ring-sky-300/40"}`}
              onMouseDown={handleStartDrag}
              onTouchStart={handleStartDrag}
              style={{
                left: `${logoX}%`,
                top: `${logoY}%`,
                transform: `translate(-50%, -50%) rotate(${logoRotation}deg) scale(${logoScale / 100}) skew(${logoSkewX}deg, ${logoSkewY}deg)`,
                opacity: logoOpacity,
                transition: isDragging ? "none" : "transform 0.1s ease-out, opacity 0.1s ease-out",
                zIndex: 20,
              }}
            >
              {/* Optional Solid Color Overlay using CSS mask technique if enabled */}
              <div 
                className={`relative w-48 transition-all ${blendModeClassMap[logoBlendMode]}`}
                style={{
                  mixBlendMode: logoBlendMode === "normal" ? undefined : (logoBlendMode as any),
                }}
              >
                {logoColorMode === "custom" ? (
                  <div
                    className="w-full aspect-square mask-image bg-current"
                    style={{
                      WebkitMaskImage: `url(${logoUrl})`,
                      maskImage: `url(${logoUrl})`,
                      WebkitMaskSize: "contain",
                      maskSize: "contain",
                      WebkitMaskRepeat: "no-repeat",
                      maskRepeat: "no-repeat",
                      WebkitMaskPosition: "center",
                      maskPosition: "center",
                      backgroundColor: logoCustomColor,
                      color: logoCustomColor,
                      height: "auto",
                      minHeight: "120px"
                    }}
                  />
                ) : (
                  <img
                    ref={logoRef}
                    src={logoUrl}
                    alt="Custom Branding Logo"
                    className="w-full h-auto object-contain pointer-events-none select-none max-h-48"
                    style={{
                      filter: getLogoFilter(),
                    }}
                    referrerPolicy="no-referrer"
                  />
                )}

                {/* Micro Adjustment visual handles (only shown on hover when not dragging) */}
                <div className="absolute -top-6 -right-6 hidden group-hover/logo:flex items-center gap-1 bg-gray-900/90 text-white rounded-md px-1.5 py-0.5 shadow-md">
                  <Move className="w-3 h-3" />
                  <span className="text-[10px] font-mono font-medium">Drag</span>
                </div>
              </div>
            </div>
          ) : (
            // Upload Prompt Placeholder when no logo is uploaded
            <div className="absolute inset-x-6 top-1/2 -translate-y-1/2 flex flex-col items-center justify-center p-6 bg-white/70 backdrop-blur-sm border-2 border-dashed border-gray-300 rounded-xl text-center shadow-sm select-none mx-auto max-w-sm">
              <Layers className="w-10 h-10 text-gray-400 mb-2.5 animate-bounce" />
              <h4 className="text-sm font-semibold text-gray-800">No branding logo applied</h4>
              <p className="text-xs text-gray-500 mt-1 max-w-xs">
                Upload your PNG/SVG logo in the editor on the right or type a prompt to generate one using AI.
              </p>
            </div>
          )}
        </div>

        {/* Mini Guide bar at the bottom */}
        {logoUrl && (
          <div className="absolute bottom-3 inset-x-3 bg-black/60 backdrop-blur-sm py-1.5 px-3 rounded-lg text-[10px] text-white flex justify-between items-center z-10 transition-opacity duration-300 group-hover:opacity-100 opacity-60">
            <span className="flex items-center gap-1">
              <Move className="w-3 h-3 text-sky-450" />
              Drag logo to position on the fabric
            </span>
            <span className="font-mono text-gray-300">
              L: {logoX}% · T: {logoY}% · R: {logoRotation}° · S: {logoScale}%
            </span>
          </div>
        )}
      </div>

      {/* Tip helper */}
      <p className="text-[11px] text-gray-400 mt-3 text-center">
        Tip: Double-click sliders to reset their fine values. Multiply blend mode recommended for white fabrics.
      </p>
    </div>
  );
};
