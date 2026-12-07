export const SKILL_ICON_OPTIONS = [
  { value: "code-2", label: "Code" },
  { value: "braces", label: "Braces / JavaScript" },
  { value: "file-code-2", label: "File Code" },
  { value: "terminal", label: "Terminal" },
  { value: "atom", label: "Atom / React" },
  { value: "layers-3", label: "Layers / Framework" },
  { value: "database", label: "Database / SQL" },
  { value: "server", label: "Server / Backend" },
  { value: "cloud", label: "Cloud" },
  { value: "cpu", label: "CPU / Computing" },
  { value: "palette", label: "Palette / Styling" },
  { value: "blocks", label: "Blocks" },
  { value: "git-branch", label: "Git Branch" },
  { value: "github", label: "GitHub" },
  { value: "globe", label: "Globe / Web" },
  { value: "monitor", label: "Monitor / Desktop" },
  { value: "smartphone", label: "Smartphone / Mobile" },
  { value: "workflow", label: "Workflow" },
  { value: "package", label: "Package" },
  { value: "container", label: "Container" },
  { value: "figma", label: "Figma" },
  { value: "flame", label: "Flame" },
  { value: "zap", label: "Zap / Performance" },
  { value: "shield-check", label: "Shield / Security" },
  { value: "sparkles", label: "Sparkles / Motion" },
  { value: "network", label: "Network" },
] as const;

export type SkillIconKey = (typeof SKILL_ICON_OPTIONS)[number]["value"];

const SKILL_ICON_KEY_SET = new Set<string>(SKILL_ICON_OPTIONS.map((option) => option.value));

export function isSkillIconKey(value: unknown): value is SkillIconKey {
  return typeof value === "string" && SKILL_ICON_KEY_SET.has(value);
}
