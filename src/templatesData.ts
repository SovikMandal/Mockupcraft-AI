import { MockupTemplate } from "./types";

export const MOCKUP_TEMPLATES: MockupTemplate[] = [
  {
    id: "t-shirt",
    name: "Classic Tee Mockup",
    category: "apparel",
    image: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1000&q=85",
    defaultX: 50,
    defaultY: 42,
    defaultScale: 40,
    defaultRotation: 0,
    printableAreaWidth: 32,
    printableAreaHeight: 38,
    description: "Hang-laid white cotton crewneck t-shirt with clean folds. Perfect for breast prints, large pocket designs, or full-width chest designs."
  },
  {
    id: "hoodie",
    name: "Premium Street Hoodie",
    category: "accessories", // Apparel/Accessories
    image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1000&q=85",
    defaultX: 50,
    defaultY: 45,
    defaultScale: 35,
    defaultRotation: 0,
    printableAreaWidth: 28,
    printableAreaHeight: 28,
    description: "Slouchy heavy-weight minimalist overhead hoodie template. Features elegant organic shadows on soft cotton-blend."
  },
  {
    id: "ceramic-mug",
    name: "Barista Coffee Mug",
    category: "drinkware",
    image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=1000&q=85",
    defaultX: 47,
    defaultY: 52,
    defaultScale: 35,
    defaultRotation: 0,
    printableAreaWidth: 24,
    printableAreaHeight: 28,
    description: "Ceramic stoneware café mug resting on rustic wood. Features natural lighting that works exceptionally well with multiply blending."
  },
  {
    id: "canvas-tote",
    name: "Organic Canvas Tote",
    category: "accessories",
    image: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1000&q=85",
    defaultX: 50,
    defaultY: 54,
    defaultScale: 45,
    defaultRotation: 0,
    printableAreaWidth: 38,
    printableAreaHeight: 38,
    description: "Heavy cotton canvas flatlay shopper tote with stout handles. Excellent high-contrast fabric texture for print previewing."
  },
  {
    id: "baseball-cap",
    name: "Classic Dad Cap",
    category: "accessories",
    image: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=1000&q=85",
    defaultX: 50,
    defaultY: 45,
    defaultScale: 30,
    defaultRotation: 0,
    printableAreaWidth: 20,
    printableAreaHeight: 14,
    description: "Six-panel heavy brushed cotton low profile strapback cap. Perfect for subtle center-stitched embroidery lookups."
  },
  {
    id: "phone-case",
    name: "Sleek Cased iPhone",
    category: "lifestyle",
    image: "https://images.unsplash.com/photo-1541807084-5c52b6b3adef?auto=format&fit=crop&w=1000&q=85",
    defaultX: 50,
    defaultY: 50,
    defaultScale: 40,
    defaultRotation: 0,
    printableAreaWidth: 32,
    printableAreaHeight: 52,
    description: "Minimal clear protective case mockup context. Best suited for high-density, full-height pattern prints or centered brand logos."
  },
  {
    id: "water-bottle",
    name: "Eco Thermal Flask",
    category: "drinkware",
    image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=1000&q=85",
    defaultX: 50,
    defaultY: 53,
    defaultScale: 30,
    defaultRotation: 0,
    printableAreaWidth: 20,
    printableAreaHeight: 32,
    description: "Double-walled vacuum insulated flask on cold gray stone. Provides sharp realistic lighting contrast for vertical laser-etched badges."
  }
];
