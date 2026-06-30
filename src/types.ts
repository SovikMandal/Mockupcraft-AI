export type BlendMode =
  | "normal"
  | "multiply"
  | "screen"
  | "overlay"
  | "color-burn"
  | "darken"
  | "lighten"
  | "difference";

export interface MockupTemplate {
  id: string;
  name: string;
  category: "apparel" | "drinkware" | "accessories" | "lifestyle" | "custom";
  image: string;
  defaultX: number; // Percentage offset from left (0 - 100)
  defaultY: number; // Percentage offset from top (0 - 100)
  defaultScale: number; // default percentage scale of logo (e.g., 25)
  defaultRotation: number; // default rotation in degrees (0)
  printableAreaWidth: number; // percentage width of print bounding box overlay
  printableAreaHeight: number; // percentage height of print bounding box overlay
  description: string;
}

export interface GeneratedAsset {
  id: string;
  imageUrl: string;
  prompt: string;
  timestamp: string;
  type: "logo" | "backdrop";
}

export interface PrintSettings {
  dpi: 150 | 300;
  widthInches: number;
  heightInches: number;
  fileFormat: "png" | "jpeg";
  includeBleed: boolean;
  colorSpace: "RGB" | "CMYK_WARNING";
}
