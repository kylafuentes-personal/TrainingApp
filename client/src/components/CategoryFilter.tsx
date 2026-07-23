import { CATEGORY_META } from "../types";
import type { Category } from "../types";

interface Props {
  value: Category | "all";
  onChange: (value: Category | "all") => void;
  counts: Record<string, number>;
}

const CATEGORIES: (Category | "all")[] = ["all", "off-beat-stay", "local-eat", "hidden-gem", "experience", "viewpoint"];

export default function CategoryFilter({ value, onChange, counts }: Props) {
  return (
    <div className="category-filter">
      {CATEGORIES.map((cat) => {
        const meta = cat === "all" ? { label: "All", emoji: "🌍", color: "#e8e8e8" } : CATEGORY_META[cat];
        const active = value === cat;
        return (
          <button
            key={cat}
            className={`chip${active ? " chip-active" : ""}`}
            style={active ? { borderColor: meta.color, color: meta.color } : undefined}
            onClick={() => onChange(cat)}
          >
            <span>{meta.emoji}</span> {meta.label}
            <span className="chip-count">{counts[cat] ?? 0}</span>
          </button>
        );
      })}
    </div>
  );
}
