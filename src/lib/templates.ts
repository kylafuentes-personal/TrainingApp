/**
 * Template catalogue. Kept isomorphic (no canvas, no DOM) so the server can
 * validate a submitted template id and the client can drive both the editor
 * form and the renderer from the same definitions.
 */

export type ChatMessage = { from: "them" | "me"; text: string };

export type FieldDef =
  | { kind: "text"; name: string; label: string; placeholder?: string; maxLength?: number }
  | { kind: "textarea"; name: string; label: string; placeholder?: string; maxLength?: number }
  | { kind: "image"; name: string; label: string; help?: string }
  | { kind: "messages"; name: string; label: string };

export type TemplateDef = {
  id: string;
  name: string;
  tagline: string;
  /** Export canvas size. Meme swaps height to match the uploaded image. */
  width: number;
  height: number;
  fields: FieldDef[];
  defaults: Record<string, unknown>;
};

export const TEMPLATES: TemplateDef[] = [
  {
    id: "chat",
    name: "Group Chat Meltdown",
    tagline: "Fake a text thread. Obviously fake — every export is stamped.",
    width: 1080,
    height: 1350,
    fields: [
      { kind: "text", name: "contact", label: "Chat name", placeholder: "Mum", maxLength: 40 },
      { kind: "messages", name: "messages", label: "Messages" },
    ],
    defaults: {
      contact: "Mum",
      messages: [
        { from: "them", text: "why is there a goat in the garden" },
        { from: "me", text: "long story" },
        { from: "them", text: "I have time." },
      ] satisfies ChatMessage[],
    },
  },
  {
    id: "meme",
    name: "Classic Meme",
    tagline: "Your image, big white letters, no notes.",
    width: 1080,
    height: 1080,
    fields: [
      { kind: "image", name: "image", label: "Background image", help: "Stays on your device — never uploaded." },
      { kind: "text", name: "top", label: "Top text", placeholder: "NOBODY:", maxLength: 80 },
      { kind: "text", name: "bottom", label: "Bottom text", placeholder: "ME AT 3AM:", maxLength: 80 },
    ],
    defaults: { top: "NOBODY:", bottom: "ME AT 3AM:" },
  },
  {
    id: "award",
    name: "Unserious Award",
    tagline: "An official-looking certificate for deeply unofficial achievements.",
    width: 1350,
    height: 1080,
    fields: [
      { kind: "text", name: "recipient", label: "Awarded to", placeholder: "Dave", maxLength: 40 },
      { kind: "text", name: "award", label: "Award title", placeholder: "Worst Parallel Parker Alive", maxLength: 60 },
      { kind: "textarea", name: "reason", label: "Citation", placeholder: "For eleven minutes of sustained effort in a space that was, frankly, enormous.", maxLength: 220 },
      { kind: "text", name: "org", label: "Issued by", placeholder: "The International Committee of People Who Watched", maxLength: 60 },
    ],
    defaults: {
      recipient: "Dave",
      award: "Worst Parallel Parker Alive",
      reason: "For eleven minutes of sustained effort in a space that was, frankly, enormous.",
      org: "The International Committee of People Who Watched",
    },
  },
];

export function templateById(id: string): TemplateDef | undefined {
  return TEMPLATES.find((template) => template.id === id);
}

export function isTemplateId(id: unknown): id is string {
  return typeof id === "string" && TEMPLATES.some((template) => template.id === id);
}
