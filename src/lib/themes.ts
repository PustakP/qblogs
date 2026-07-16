/**
 * Theme registry. Adding a theme =
 *   1. add a [data-theme="my-id"] block in src/styles/themes.css
 *   2. add one line here.
 * `swatch` is only used for the color-dot preview in the theme switcher.
 */
export interface ThemeMeta {
  id: string;
  label: string;
  swatch: string;
}

export const THEMES: ThemeMeta[] = [
  { id: "x-dark", label: "X Dark (lights out)", swatch: "#1d9bf0" },
  { id: "old-twitter", label: "Old Twitter (2012)", swatch: "#0084b4" },
];

export const DEFAULT_THEME = "x-dark";

export const THEME_STORAGE_KEY = "qblogs-theme";

export function isValidTheme(id: string | null | undefined): id is string {
  return !!id && THEMES.some((t) => t.id === id);
}
