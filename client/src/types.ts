export type Category = "hidden-gem" | "off-beat-stay" | "local-eat" | "viewpoint" | "experience";

export interface Photo {
  id: number;
  url: string;
  caption: string | null;
  isSeed: boolean;
}

export interface Tip {
  id: number;
  author: string;
  body: string;
  createdAt: string;
}

export interface Place {
  id: number;
  name: string;
  category: Category;
  country: string;
  city: string | null;
  lat: number;
  lng: number;
  description: string;
  vibeTags: string[];
  submittedBy: string;
  priceHint: string | null;
  createdAt: string;
  photos: Photo[];
  tips: Tip[];
}

export const CATEGORY_META: Record<Category, { label: string; color: string; emoji: string }> = {
  "off-beat-stay": { label: "Places to Stay", color: "#ef6f6c", emoji: "\u{1F3D5}️" },
  "local-eat": { label: "Local Eats", color: "#7fd9a4", emoji: "\u{1F372}" },
  "hidden-gem": { label: "Hidden Gems", color: "#f2c14e", emoji: "\u{1F48E}" },
  experience: { label: "Experiences", color: "#c792ea", emoji: "✨" },
  viewpoint: { label: "View Points", color: "#6fb8f2", emoji: "\u{1F5FB}" },
};
