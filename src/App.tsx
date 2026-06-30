import { useState, useRef, useEffect } from "react";
import { 
  Layers, 
  HelpCircle, 
  CheckCircle2, 
  X, 
  Cpu, 
  Info, 
  ArrowRight,
  Sparkles,
  Printer,
  Shirt
} from "lucide-react";
import { CanvasStage } from "./components/CanvasStage";
import { Sidebar } from "./components/Sidebar";
import { Toolbar } from "./components/Toolbar";
import { PrintExporters } from "./components/PrintExporters";
import { MockupTemplate, BlendMode } from "./types";
import { MOCKUP_TEMPLATES } from "./templatesData";

// Premium default colorful abstract geometric logo graphic to make the workspace gorgeous on first render
const INITIAL_LOGO_URL = "https://images.unsplash.com/photo-1620121692029-d088224ddc74?auto=format&fit=crop&w=400&h=400&q=80";

export default function App() {
  // Staging Template State
  const [currentTemplate, setCurrentTemplate] = useState<MockupTemplate>(MOCKUP_TEMPLATES[0]);
  const [customBackdrop, setCustomBackdrop] = useState<string | null>(null);

  // Logo Brand Asset State
  const [logoUrl, setLogoUrl] = useState<string | null>(INITIAL_LOGO_URL);
  const [logoX, setLogoX] = useState<number>(MOCKUP_TEMPLATES[0].defaultX);
  const [logoY, setLogoY] = useState<number>(MOCKUP_TEMPLATES[0].defaultY);
  const [logoScale, setLogoScale] = useState<number>(MOCKUP_TEMPLATES[0].defaultScale);
  const [logoRotation, setLogoRotation] = useState<number>(MOCKUP_TEMPLATES[0].defaultRotation);
  const [logoOpacity, setLogoOpacity] = useState<number>(0.95);
  const [logoBlendMode, setLogoBlendMode] = useState<BlendMode>("multiply"); // Default multiply is brilliant on white tee
  const [logoColorMode, setLogoColorMode] = useState<"original" | "white" | "black" | "custom">("original");
  const [logoCustomColor, setLogoCustomColor] = useState<string>("#2563EB");
  const [logoSkewX, setLogoSkewX] = useState<number>(0);
  const [logoSkewY, setLogoSkewY] = useState<number>(0);

  // Editor Guides
  const [showSafeZone, setShowSafeZone] = useState<boolean>(true);
  const [isLoadingImage, setIsLoadingImage] = useState<boolean>(false);
  const [showHelpModal, setShowHelpModal] = useState<boolean>(false);

  // Dynamic notification toast
  const [notification, setNotification] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);

  // Trigger composite function on CanvasStage dynamically
  const exportPreviewFnRef = useRef<((callback: (dataUrl: string) => void) => void) | null>(null);

  // Setup Notification Helper
  const showNotification = (message: string, type: "success" | "error" | "info" = "info") => {
    setNotification({ message, type });
  };

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  // Handle active template switching
  const handleSelectTemplate = (template: MockupTemplate) => {
    setCurrentTemplate(template);
    // Align logo coordinates to safety defaults for chosen product template
    setLogoX(template.defaultX);
    setLogoY(template.defaultY);
    setLogoScale(template.defaultScale);
    setLogoRotation(template.defaultRotation);
    setLogoSkewX(0);
    setLogoSkewY(0);
  };

  // Handle fine coordinate overrides
  const handleUpdateLogoCoords = (x: number, y: number) => {
    setLogoX(x);
    setLogoY(y);
  };

  // Handle logo positional parameters merge
  const handleUpdateLogoParams = (params: {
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
  }) => {
    if (params.scale !== undefined) setLogoScale(params.scale);
    if (params.rotation !== undefined) setLogoRotation(params.rotation);
    if (params.opacity !== undefined) setLogoOpacity(params.opacity);
    if (params.blendMode !== undefined) setLogoBlendMode(params.blendMode);
    if (params.colorMode !== undefined) setLogoColorMode(params.colorMode);
    if (params.customColor !== undefined) setLogoCustomColor(params.customColor);
    if (params.skewX !== undefined) setLogoSkewX(params.skewX);
    if (params.skewY !== undefined) setLogoSkewY(params.skewY);
    if (params.x !== undefined) setLogoX(params.x);
    if (params.y !== undefined) setLogoY(params.y);
  };

  // Reset Logo coordinates
  const handleResetLogoCoords = () => {
    if (customBackdrop) {
      // If custom backdrop, fallback to standard central alignment
      setLogoX(50);
      setLogoY(50);
      setLogoScale(40);
      setLogoRotation(0);
      setLogoSkewX(0);
      setLogoSkewY(0);
      showNotification("Asset repositioned strictly to center.", "info");
    } else {
      setLogoX(currentTemplate.defaultX);
      setLogoY(currentTemplate.defaultY);
      setLogoScale(currentTemplate.defaultScale);
      setLogoRotation(currentTemplate.defaultRotation);
      setLogoSkewX(0);
      setLogoSkewY(0);
      showNotification(`Aligned to original template placement zone.`, "info");
    }
  };

  // Register exporter function reference
  const registerExportPreviewTrigger = (triggerFn: (callback: (dataUrl: string) => void) => void) => {
    exportPreviewFnRef.current = triggerFn;
  };

  const triggerExportPreview = (callback: (dataUrl: string) => void) => {
    if (exportPreviewFnRef.current) {
      exportPreviewFnRef.current(callback);
    } else {
      showNotification("Staging exporter is not initialized. Please wait.", "error");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans text-gray-900">
      
      {/* HEADER BAR */}
      <header className="bg-white border-b border-gray-150 py-3.5 px-6 shrink-0 shadow-sm relative z-40">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Logo Brand Brand */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gray-950 rounded-xl flex items-center justify-center text-white shadow-md relative overflow-hidden group">
              <Layers className="w-5 h-5 group-hover:rotate-12 transition-transform duration-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-extrabold tracking-tight text-gray-950">MockupCraft AI</h1>
                <span className="text-[9px] font-bold tracking-wider px-1.5 py-0.5 bg-gray-100 text-gray-600 rounded bg-gradient-to-r from-gray-100 to-gray-200">PRO v2.5</span>
              </div>
              <p className="text-[10.5px] text-gray-500 font-medium mt-0.5">Interactive on-demand merchandise mockups & print-ready generator</p>
            </div>
          </div>

          {/* Quick Stats & Help info buttons */}
          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2.5 bg-gray-50 border border-gray-150 py-1.5 px-3 rounded-xl text-xs font-medium text-gray-600">
              <Cpu className="w-3.5 h-3.5 text-emerald-500" />
              <span>Full-Stack server running</span>
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
            </div>

            <button
              onClick={() => setShowHelpModal(true)}
              className="p-2 text-gray-450 hover:text-gray-950 hover:bg-gray-100 rounded-xl transition duration-200"
              title="View Printing Guidelines"
            >
              <HelpCircle className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* WORKSPACE LAYOUT CONTAINER */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 lg:p-8 flex flex-col lg:grid lg:grid-cols-12 lg:gap-6 lg:min-h-[calc(100vh-80px)] overflow-hidden">
        
        {/* PANEL 1: SIDEBAR (Product Catalog, AI backdrop generation, AI logo synthesis) */}
        <section className="col-span-12 lg:col-span-4 xl:col-span-3 border border-gray-150 rounded-2xl bg-white shadow-sm overflow-hidden h-[500px] lg:h-[82vh]">
          <Sidebar
            currentTemplate={customBackdrop ? null : currentTemplate}
            selectedTemplateId={customBackdrop ? "custom" : currentTemplate.id}
            onSelectTemplate={handleSelectTemplate}
            onSelectCustomBackdrop={(url) => {
              setCustomBackdrop(url);
              // reset logo placement to default center for custom backdrops
              setLogoX(50);
              setLogoY(50);
              setLogoScale(35);
              setLogoRotation(0);
            }}
            onLogoGeneratedAndSelected={(url) => {
              setLogoUrl(url);
              handleUpdateLogoParams({ colorMode: "original" }); // default custom generated logo to original blend colors
            }}
            isLoadingImage={isLoadingImage}
            setIsLoadingImage={setIsLoadingImage}
            onShowNotification={showNotification}
          />
        </section>

        {/* PANEL 2: MIDDLE VISUALIZATION STAGE */}
        <section className="col-span-12 lg:col-span-5 xl:col-span-5 flex items-center justify-center py-6 lg:py-0">
          <div className="w-full h-full bg-white border border-gray-150 rounded-2xl p-4 shadow-sm flex flex-col justify-between">
            <div className="text-center mb-2 shrink-0">
              <h2 className="text-xs font-bold uppercase tracking-wider text-gray-450">Active Mockup Canvas</h2>
            </div>
            
            <div className="flex-1 w-full flex items-center justify-center relative">
              {isLoadingImage && (
                <div className="absolute inset-0 z-30 bg-white/70 backdrop-blur-sm rounded-xl flex flex-col items-center justify-center p-6 text-center animate-fadeIn">
                  <div className="relative mb-4 flex items-center justify-center">
                    <div className="w-12 h-12 border-4 border-gray-900 border-t-transparent rounded-full animate-spin" />
                    <Sparkles className="w-5 h-5 text-amber-500 absolute animate-pulse" />
                  </div>
                  <h4 className="text-sm font-bold text-gray-900">AI is crafting graphic assets</h4>
                  <p className="text-xs text-gray-500 mt-1.5 max-w-xs leading-normal">
                    Querying backend Gemini Image diffusion pipelines. Compiling custom layers...
                  </p>
                </div>
              )}
              
              <CanvasStage
                template={currentTemplate}
                customBackdrop={customBackdrop}
                logoUrl={logoUrl}
                logoX={logoX}
                logoY={logoY}
                logoScale={logoScale}
                logoRotation={logoRotation}
                logoOpacity={logoOpacity}
                logoBlendMode={logoBlendMode}
                logoColorMode={logoColorMode}
                logoCustomColor={logoCustomColor}
                logoSkewX={logoSkewX}
                logoSkewY={logoSkewY}
                showSafeZone={showSafeZone}
                onUpdateLogoCoords={handleUpdateLogoCoords}
                onExportPreview={registerExportPreviewTrigger}
                onUpdateLogoParams={handleUpdateLogoParams}
              />
            </div>
          </div>
        </section>

        {/* PANEL 3: TOOLBAR KNOBS & EXPORTERS */}
        <section className="col-span-12 lg:col-span-3 xl:col-span-4 flex flex-col space-y-6 lg:h-[82vh] lg:overflow-y-auto pr-0.5 pb-20 lg:pb-0">
          
          {/* Logo fine position tools */}
          <Toolbar
            logoUrl={logoUrl}
            logoX={logoX}
            logoY={logoY}
            logoScale={logoScale}
            logoRotation={logoRotation}
            logoOpacity={logoOpacity}
            logoBlendMode={logoBlendMode}
            logoColorMode={logoColorMode}
            logoCustomColor={logoCustomColor}
            logoSkewX={logoSkewX}
            logoSkewY={logoSkewY}
            showSafeZone={showSafeZone}
            onUpdateLogoUrl={setLogoUrl}
            onUpdateLogoParams={handleUpdateLogoParams}
            onToggleSafeZone={() => setShowSafeZone(!showSafeZone)}
            onResetLogoCoords={handleResetLogoCoords}
          />

          {/* High resolution export tools */}
          <PrintExporters
            logoUrl={logoUrl}
            template={customBackdrop ? null : currentTemplate}
            customBackdrop={customBackdrop}
            logoColorMode={logoColorMode}
            logoCustomColor={logoCustomColor}
            triggerExportPreview={triggerExportPreview}
            onShowNotification={showNotification}
          />
        </section>

      </main>

      {/* TOAST SYSTEM INDICATOR Notification */}
      {notification && (
        <div 
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl border transition-all duration-300 transform translate-y-0 animate-fadeIn ${
            notification.type === "success" 
              ? "bg-emerald-50 border-emerald-200 text-emerald-900" 
              : notification.type === "error" 
                ? "bg-red-50 border-red-200 text-red-900" 
                : "bg-blue-50 border-blue-200 text-blue-900"
          }`}
        >
          {notification.type === "success" ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          ) : (
            <Info className="w-5 h-5 text-gray-500 shrink-0" />
          )}
          <span className="text-xs font-bold leading-normal">{notification.message}</span>
          <button 
            onClick={() => setNotification(null)}
            className="text-gray-400 hover:text-gray-900 font-bold ml-1"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* USER INSTRUCTION CHECKLIST MODAL */}
      {showHelpModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden border border-gray-150 animate-fadeIn p-6 space-y-4">
            
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-base font-bold text-gray-950 flex items-center gap-2">
                <Printer className="w-5 h-5 text-gray-900" />
                <span>Merchandise Printing Guidelines</span>
              </h3>
              <button 
                onClick={() => setShowHelpModal(false)}
                className="p-1 text-gray-400 hover:text-gray-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs text-gray-600 space-y-3 leading-relaxed">
              <p>
                To secure pristine real-world results when placing digital graphics onto physical apparel, mugs, or cases, follow these industry standards:
              </p>

              <div className="space-y-2">
                <h4 className="font-bold text-gray-900 flex items-center gap-1.5 text-xs">
                  <span className="w-1.5 h-1.5 bg-gray-900 rounded-full" />
                  1. Transparent Alpha Channel & PNG
                </h4>
                <p className="pl-3">
                  Always use transparent graphics wrappers (such as PNG or SVG) to avoid raw square paper backdrops printing onto dark fibers.
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-bold text-gray-900 flex items-center gap-1.5 text-xs">
                  <span className="w-1.5 h-1.5 bg-gray-900 rounded-full" />
                  2. 300 DPI (Dots Per Inch) Density
                </h4>
                <p className="pl-3">
                  Printers deposit pigment points dense to 300 DPI. Using 72 DPI screen resolution formats causes pixelated printout jaggedness in final products.
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-bold text-gray-900 flex items-center gap-1.5 text-xs">
                  <span className="w-1.5 h-1.5 bg-gray-900 rounded-full" />
                  3. Alignments & Bleed Setup
                </h4>
                <p className="pl-3">
                  Utilize the <b>Print Zone Bounds</b> guidelines. Keeping critical typography safe from outer margins ensures direct-to-garment plates do not clip words.
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 flex justify-end">
              <button
                onClick={() => setShowHelpModal(false)}
                className="bg-gray-950 text-white rounded-lg py-2 px-4 font-bold text-xs hover:bg-gray-800"
              >
                Got it, Thanks
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Informative quick tip banner for full screen preview */}
      <footer className="bg-white border-t border-gray-150 py-3 text-center shrink-0">
        <p className="text-[10.5px] text-gray-500 font-semibold max-w-2xl mx-auto px-4 leading-normal">
          This mockup studio operates entirely offline-capable client-side except for backend-bound <b>Gemini Image Generators</b>. High quality exports do not compile pixelated mockups.
        </p>
      </footer>

    </div>
  );
}
