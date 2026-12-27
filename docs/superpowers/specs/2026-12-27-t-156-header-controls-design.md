# Header controls: search icon, language list, theme switch (T-156)

Date: 2026-12-27. Asked for by the owner during the T-141 review.

## Decided by the owner

- Search: a magnifier icon beside the word.
- Language: a list to choose from instead of a single link, so a third language fits. A globe icon on the button, plain language names in the list, no flags.
- Theme: a switch with sun and moon icons instead of the "Dark mode" button.

## Design

- **Icons:** small inline SVGs, `currentColor`, `aria-hidden`. No icon library.
- **Search:** the button keeps its text, shortcut hint and accessible name.
- **Language list:** a `<details>` with links, so it works without JavaScript. **[call]** Links, not a `<select>`: each entry is a real address with `hreflang` and `lang`, and choosing by keyboard does not navigate by accident.
  - The button shows the globe and the current language's own name ("Polski"), with hidden text that names the control. The visible word stays part of the accessible name.
  - The list holds every entry of `LOCALES` under its own name; the current one is marked with `aria-current="true"` and a check mark. The others lead to the same page in that language (`switchHref`).
  - Escape closes it and returns focus to the button; a click or focus outside closes it.
  - `switchHref` recognises only `pl` as a prefix. It takes the prefixes from `LOCALES` instead, so the next language needs no change there.
  - Pages without a twin (404, dev) show no list, as today.
- **Theme switch:** a `<button role="switch" aria-checked>` with the label "Dark mode" / "Tryb ciemny" as its accessible name; sun and moon are drawn on the track, the thumb covers one side. State is shown by position and icon, not by colour alone. Stored value, first-paint script and default stay as they are.
  - The switch must not look wrong before hydration on a dark page: its look follows the `dark` class in CSS, not the island's state. **[call]**
- **Size:** targets at least 24 by 24 px, all three controls the same height, one row at 390 px in both languages.

## Checks

`check-i18n.ts` (the switch link: list entries, current mark, addresses), a check for the list (keyboard, Escape, outside click), the theme switch (state, storage, reload without a wrong state), one row and no sideways scroll at 390 px, axe with the list open in light and dark. Unit test for `switchHref`.

## Not included

A third language, a "follow the system" theme option, remembering the language.
