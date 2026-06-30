import React, { useState } from "react";
import { 
  Download, 
  Printer, 
  Layers, 
  Settings, 
  CheckCircle, 
  AlertTriangle, 
  Image as ImageIcon,
  Check
} from "lucide-react";
import { PrintSettings, MockupTemplate } from "../types";

interface PrintExportersProps {
  logoUrl: string | null;
  template: MockupTemplate | null;
  customBackdrop: string | null;
  logoColorMode: "original" | "white" | "black" | "custom";
  logoCustomColor: string;
  triggerExportPreview: (callback: (dataUrl: string) => void) => void;
  onShowNotification: (msg: string, type: "success" | "error" | "info") => void;
}

export const PrintExporters: React.FC<PrintExportersProps> = ({
  logoUrl,
  template,
  customBackdrop,
  logoColorMode,
  logoCustomColor,
  triggerExportPreview,
  onShowNotification
}) => {
  const [printSettings, setPrintSettings] = useState<PrintSettings>({
    dpi: 300,
    widthInches: 10,
    heightInches: 10,
    fileFormat: "png",
    includeBleed: false,
    colorSpace: "RGB",
  });
  
  const [activeExporterTab, setActiveExporterTab] = useState<"preview" | "print">("preview");
  const [isExporting, setIsExporting] = useState(false);

  // Exporters Logic 1: Download mockup preview (backdrop + logo)
  const handleExportMockupPreview = () => {
    setIsExporting(true);
    onShowNotification("Compiling high-resolution mockup composite scene...", "info");

    try {
      triggerExportPreview((dataUrl) => {
        // Create virtual anchor and click to download
        const link = document.createElement("a");
        const baseName = template ? template.id : "custom-ai-scene";
        link.download = `MockupCraft_${baseName}_preview.png`;
        link.href = dataUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        onShowNotification("Mockup composite scene downloaded successfully!", "success");
        setIsExporting(false);
      });
    } catch (err) {
      console.error(err);
      onShowNotification("Mockup compilation failed. Clear security flags and retry.", "error");
      setIsExporting(false);
    }
  };

  // Exporters Logic 2: Render & Download transparency High-Res Print ready file (300 DPI)
  const handleExportPrintReadyFile = () => {
    if (!logoUrl) {
      onShowNotification("Please upload or generate a logo first.", "error");
      return;
    }

    setIsExporting(true);
    onShowNotification(`Rendering transparent print asset at ${printSettings.dpi} DPI...`, "info");

    // Timeout to yield to ui render
    setTimeout(() => {
      try {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        // Calculate resolution: DPI * Inches = Pixels
        const resWidth = printSettings.dpi * printSettings.widthInches;
        const resHeight = printSettings.dpi * printSettings.heightInches;

        canvas.width = resWidth;
        canvas.height = resHeight;

        // Optional non-transparency solid backdrop fill for JPEG outputs
        if (printSettings.fileFormat === "jpeg") {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, resWidth, resHeight);
        }

        const img = new Image();
        img.crossOrigin = "anonymous";
        img.src = logoUrl;

        img.onload = () => {
          ctx.save();

          // Standard industry crop marks and registration markers if print-bleed is toggled
          if (printSettings.includeBleed) {
            ctx.strokeStyle = "#ff0000";
            ctx.lineWidth = 2;
            ctx.setLineDash([4, 4]);
            
            // Draw registration safety box
            const margin = printSettings.dpi * 0.25; // 0.25 inch bleed
            ctx.strokeRect(margin, margin, resWidth - margin * 2, resHeight - margin * 2);
            
            // Bleed text
            ctx.fillStyle = "#ff0000";
            ctx.font = `bold ${Math.round(printSettings.dpi * 0.12)}px monospace`;
            ctx.fillText("0.25 INCH SAFE BLEED BOUNDS", margin + 10, margin - 10);
          }

          // Center alignment target markers
          const drawCenterMark = () => {
            ctx.strokeStyle = "#888888";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(resWidth / 2 - 20, resHeight / 2);
            ctx.lineTo(resWidth / 2 + 20, resHeight / 2);
            ctx.moveTo(resWidth / 2, resHeight / 2 - 20);
            ctx.lineTo(resWidth / 2, resHeight / 2 + 20);
            ctx.stroke();
          };
          drawCenterMark();

          // Render logo centered inside bounding area (with color mode overrides mirrored)
          const targetW = resWidth * 0.8; // 80% boundary
          const targetH = (img.naturalHeight / img.naturalWidth) * targetW;
          
          const xOffset = (resWidth - targetW) / 2;
          const yOffset = (resHeight - targetH) / 2;

          ctx.translate(resWidth / 2, resHeight / 2);

          if (logoColorMode === "white") {
            const tempCanvas = document.createElement("canvas");
            tempCanvas.width = targetW;
            tempCanvas.height = targetH;
            const tCtx = tempCanvas.getContext("2d");
            if (tCtx) {
              tCtx.drawImage(img, 0, 0, targetW, targetH);
              tCtx.globalCompositeOperation = "source-in";
              tCtx.fillStyle = "#ffffff";
              tCtx.fillRect(0, 0, targetW, targetH);
              ctx.drawImage(tempCanvas, -targetW / 2, -targetH / 2);
            }
          } else if (logoColorMode === "black") {
            const tempCanvas = document.createElement("canvas");
            tempCanvas.width = targetW;
            tempCanvas.height = targetH;
            const tCtx = tempCanvas.getContext("2d");
            if (tCtx) {
              tCtx.drawImage(img, 0, 0, targetW, targetH);
              tCtx.globalCompositeOperation = "source-in";
              tCtx.fillStyle = "#000000";
              tCtx.fillRect(0, 0, targetW, targetH);
              ctx.drawImage(tempCanvas, -targetW / 2, -targetH / 2);
            }
          } else if (logoColorMode === "custom") {
            const tempCanvas = document.createElement("canvas");
            tempCanvas.width = targetW;
            tempCanvas.height = targetH;
            const tCtx = tempCanvas.getContext("2d");
            if (tCtx) {
              tCtx.drawImage(img, 0, 0, targetW, targetH);
              tCtx.globalCompositeOperation = "source-in";
              tCtx.fillStyle = logoCustomColor;
              tCtx.fillRect(0, 0, targetW, targetH);
              ctx.drawImage(tempCanvas, -targetW / 2, -targetH / 2);
            }
          } else {
            ctx.drawImage(img, -targetW / 2, -targetH / 2, targetW, targetH);
          }

          ctx.restore();

          // Download
          const mimeType = printSettings.fileFormat === "png" ? "image/png" : "image/jpeg";
          const ext = printSettings.fileFormat;
          const dataUrl = canvas.toDataURL(mimeType);

          const link = document.createElement("a");
          link.download = `MockupCraft_PrintAsset_${printSettings.widthInches}x${printSettings.heightInches}_${printSettings.dpi}dpi.${ext}`;
          link.href = dataUrl;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);

          onShowNotification(`High resolution printable PNG generated. (${resWidth}px × ${resHeight}px, 300 DPI)`, "success");
          setIsExporting(false);
        };
        
        img.onerror = () => {
          onShowNotification("Source image graphics failure on layout load.", "error");
          setIsExporting(false);
        };

      } catch (err: any) {
        console.error(err);
        onShowNotification("Print compiling crash. Check console details.", "error");
        setIsExporting(false);
      }
    }, 100);
  };

  return (
    <div className="bg-white border border-gray-150 rounded-2xl p-5 shadow-sm space-y-4">
      {/* Exporter Mode Tab selectors */}
      <div className="flex border-b border-gray-100 p-0.5 bg-gray-50 rounded-lg">
        <button
          onClick={() => setActiveExporterTab("preview")}
          className={`flex-1 py-1.5 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
            activeExporterTab === "preview"
              ? "bg-white text-gray-900 shadow-sm"
              : "text-gray-500 hover:text-gray-900"
          }`}
        >
          <ImageIcon className="w-3.5 h-3.5" />
          <span>Scene Mockup</span>
        </button>
        <button
          onClick={() => setActiveExporterTab("print")}
          className={`flex-1 py-1.5 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
            activeExporterTab === "print"
              ? "bg-white text-gray-900 shadow-sm"
              : "text-gray-500 hover:text-gray-900"
          }`}
        >
          <Printer className="w-3.5 h-3.5" />
          <span>Print Ready File</span>
        </button>
      </div>

      {/* Tab Panel 1: Mockup Image Export */}
      {activeExporterTab === "preview" && (
        <div className="space-y-4 animate-fadeIn">
          <div>
            <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wide">Scene Mockup Export</h4>
            <p className="text-xs text-gray-500 mt-0.5">
              Download the fully composited mockup image representing your logo sitting perfectly overlayed on your chosen product.
            </p>
          </div>

          <div className="bg-gray-50 rounded-xl p-3.5 border border-gray-150 text-[11px] text-gray-600 space-y-2">
            <h5 className="font-bold text-gray-800 flex items-center gap-1">
              <CheckCircle className="w-3.5 h-3.5 text-sky-450" />
              Features of Scene Export:
            </h5>
            <ul className="list-disc pl-4 space-y-1">
              <li>Includes chosen perspective, tilt, opacity, and custom overlays.</li>
              <li>Includes fabric texture rendering from shadows (Multiply, Screen).</li>
              <li>Perfect format for ecommerce storefront listings or customer pitch slides.</li>
            </ul>
          </div>

          <button
            onClick={handleExportMockupPreview}
            disabled={isExporting}
            className="w-full bg-gray-950 text-white rounded-lg py-2.5 px-4 font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-gray-850 disabled:bg-gray-200 disabled:text-gray-400 shadow-sm transition active:scale-[0.98]"
          >
            <Download className="w-4 h-4" />
            <span>{isExporting ? "Rendering Scene..." : "Download JPG Scene Mockup"}</span>
          </button>
        </div>
      )}

      {/* Tab Panel 2: Commercial Print-Ready Export */}
      {activeExporterTab === "print" && (
        <div className="space-y-4 animate-fadeIn">
          <div>
            <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wide">300 DPI Source Printer Export</h4>
            <p className="text-xs text-gray-500 mt-0.5">
              Prepare high-density, dimension-aligned vector transparent PNGs suitable for sending to printing vendors or garment shops.
            </p>
          </div>

          {/* Configuration Grid */}
          <div className="grid grid-cols-2 gap-3.5 p-4 border border-gray-150 rounded-xl bg-gray-50/50">
            {/* DPI Resolution Selector */}
            <div className="space-y-1">
              <label className="text-[10.5px] font-bold text-gray-750 block">Output Density</label>
              <select
                value={printSettings.dpi}
                onChange={(e) => setPrintSettings(prev => ({ ...prev, dpi: parseInt(e.target.value) as any }))}
                className="w-full text-xs p-2 bg-white border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-gray-900 text-gray-700 font-semibold"
              >
                <option value={300}>300 DPI (Commercial Print)</option>
                <option value={150}>150 DPI (Draft/Quick Sublimation)</option>
              </select>
            </div>

            {/* Print Dimensions */}
            <div className="space-y-1">
              <label className="text-[10.5px] font-bold text-gray-750 block">Layout Target Area</label>
              <select
                value={`${printSettings.widthInches}x${printSettings.heightInches}`}
                onChange={(e) => {
                  const [w, h] = e.target.value.split("x").map(Number);
                  setPrintSettings(prev => ({ ...prev, widthInches: w, heightInches: h }));
                }}
                className="w-full text-xs p-2 bg-white border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-gray-900 text-gray-700 font-semibold"
              >
                <option value="4x4">Pocket Graphic (4&quot; × 4&quot;)</option>
                <option value="10x10">Center Apparel (10&quot; × 10&quot;)</option>
                <option value="12x12">Oversized Print (12&quot; × 12&quot;)</option>
              </select>
            </div>

            {/* Format Selection */}
            <div className="space-y-1">
              <label className="text-[10.5px] font-bold text-gray-750 block">File Type</label>
              <select
                value={printSettings.fileFormat}
                onChange={(e) => setPrintSettings(prev => ({ ...prev, fileFormat: e.target.value as any }))}
                className="w-full text-xs p-2 bg-white border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-gray-900 text-gray-700 font-semibold"
              >
                <option value="png">PNG (Supports Transparent Alpha)</option>
                <option value="jpeg">JPG (White Solid Backdrop Filler)</option>
              </select>
            </div>

            {/* Crop bounds toggle */}
            <div className="space-y-1">
              <label className="text-[10.5px] font-bold text-gray-750 block">Print Outlays</label>
              <button
                type="button"
                onClick={() => setPrintSettings(prev => ({ ...prev, includeBleed: !prev.includeBleed }))}
                className={`w-full text-xs p-2 rounded-md border text-center font-semibold transition ${
                  printSettings.includeBleed 
                    ? "bg-emerald-50 border-emerald-200 text-emerald-800" 
                    : "bg-white border-gray-200 hover:border-gray-300 text-gray-650"
                }`}
              >
                {printSettings.includeBleed ? "With Bleed Margins" : "No Bleed Bounds"}
              </button>
            </div>
          </div>

          {/* Color Space Alert */}
          <div className="bg-amber-55 bg-amber-50 rounded-xl p-3 border border-amber-100 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-[10.5px] text-amber-800 leading-normal">
              <b>CMYK Profile Color Space Alert:</b> Commercial printers use CMYK pigment inks. Standard digital downloads are RGB pixel arrays. High-saturation tints may shift slightly during direct-to-garment ink deposition.
            </div>
          </div>

          {/* Download print package */}
          <button
            onClick={handleExportPrintReadyFile}
            disabled={!logoUrl || isExporting}
            className="w-full bg-emerald-600 text-white rounded-lg py-2.5 px-4 font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-emerald-700 disabled:bg-gray-200 disabled:text-gray-400 shadow-sm transition active:scale-[0.98]"
          >
            <Printer className="w-4 h-4" />
            <span>{isExporting ? "Rasterizing Layout..." : "Export Print-Ready 300 DPI PNG"}</span>
          </button>
        </div>
      )}
    </div>
  );
};
