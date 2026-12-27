import { useEffect, useState } from "preact/hooks";

export default function ThemeToggle({ label }: { label: string }) {
  const [dark, setDark] = useState(false);
  useEffect(
    () => setDark(document.documentElement.classList.contains("dark")),
    [],
  );

  function toggle() {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      // storage blocked: the choice just lasts for this page
    }
    setDark(next);
  }

  // the look follows the .dark class in CSS, not the state: right before hydration too
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label={label}
      onClick={toggle}
      class="relative h-8 w-14 cursor-pointer rounded-full border border-muted text-fg"
    >
      <svg
        data-icon="moon"
        class="absolute top-[7px] left-[7px] size-4"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10Z" />
      </svg>
      <svg
        data-icon="sun"
        class="absolute top-[7px] right-[7px] size-4"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" />
      </svg>
      {/* covers the other theme's icon: the one left to see is the current theme */}
      <span
        data-thumb
        class="absolute top-[3px] left-[3px] size-6 rounded-full bg-muted motion-safe:transition-transform dark:translate-x-6 forced-colors:bg-[ButtonText]"
      />
    </button>
  );
}
