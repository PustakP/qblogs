import ThemeSwitcher from "./ThemeSwitcher";
import ProfilePopover from "./ProfilePopover";

/**
 * Sticky top bar of the center column: page title + theme switcher + visitor
 * profile popover. Backdrop-blurred themed background.
 */
export default function Header({ title }: { title: string }) {
  return (
    <div
      className="sticky top-0 z-40 flex items-center justify-between border-b border-border px-4 py-2 backdrop-blur-md"
      style={{ backgroundColor: "color-mix(in srgb, var(--bg) 75%, transparent)" }}
    >
      <h1 className="py-1 text-lg font-bold text-text">{title}</h1>
      <div className="flex items-center gap-1">
        <ThemeSwitcher />
        <ProfilePopover />
      </div>
    </div>
  );
}
