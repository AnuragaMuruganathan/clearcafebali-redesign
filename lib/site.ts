export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://clearcafebali.com";

export const CAFE = {
  name: "Clear Cafe",
  address: "Jl. Hanoman No. 8, Ubud",
  hours: "8:00 to 23:00",
  lastOrder: "22:00",
  phone: "+62 878-6219-7585",
  whatsapp: "6287862197585",
  email: "clearcafe@yahoo.com",
  maps: "https://maps.app.goo.gl/XzB28ctJXMAYcosRA",
  instagram: "https://www.instagram.com/clearcafeubud/",
  facebook: "https://www.facebook.com/ClearCafeUbud/",
  tiktok: "https://www.tiktok.com/@clear.cafe.bali",
  menuPdf: "/clear-cafe-menu.pdf",
};

export const whatsapp = (text: string) => `https://wa.me/${CAFE.whatsapp}?text=${encodeURIComponent(text)}`;

/** In page order. */
export const NAV = [
  { id: "story", label: "Our story" },
  { id: "menu", label: "Menu" },
  { id: "ingredients", label: "Ingredients" },
  { id: "garden", label: "Garden" },
  { id: "whats-on", label: "What’s on" },
  { id: "guests", label: "Guests" },
];
