# MinBeregner design system

Status: November 2026 redesign, part 1 (tokens, calculator shell, reference pages).
Live reference: `/design-system` (noindex). Audit brief: `docs/audit-2026-11/`.

## Direction

minberegner.dk is a Danish tool site: people arrive from Google on a phone,
want one number, and leave. It should feel like a precise, calm, trustworthy
instrument, closer to a good pocket calculator or a well-made public
self-service form than to a magazine or a SaaS landing page.

Three rules follow from that:

1. **The calculator and its result are the hero.** H1, at most two lines of
   intro, and the first input sit on the first screen of a 390×844 phone.
   Everything long (guides, tables, FAQ) folds into `<details>` below.
2. **One loud element per page: the result.** It is the only large number,
   underlined with a double rule like a sum in a ledger (`.mb-total`). Nothing
   else competes: no gradients, no coloured tiles, no illustrations.
3. **Quiet structure.** Hairline borders and one surface colour do the work
   that shadows and tinted cards used to do.

What we deliberately do not do (the "AI template" look the audit flagged):
gradient text or glow, cream + serif + terracotta, uppercase eyebrows, rows of
identical cards with an icon in a circle, emoji icons, decorative middle dots,
staggered fade-in on load.

## Tokens

All tokens live in `@theme` in `src/app/globals.css`, so each one is both a
CSS variable and a Tailwind utility (`bg-surface`, `text-ink-2`,
`border-line-strong`). Dark values are swapped in under `.dark`. Components
use semantic tokens only; no hex values, no `dark:` pairs.

### Colour

The primary is a deep **petrol** (`#13666a`). It is calm, reads as
"trustworthy public service" without being the generic SaaS blue, and keeps
AA contrast as text on white (6.7:1). Neutrals are a cool grey nudged toward
petrol so the page feels like one material.

| Token | Light | Dark | Use | Contrast (on surface) |
|---|---|---|---|---|
| `canvas` | `#f5f7f7` | `#0d1414` | page background | |
| `surface` | `#ffffff` | `#162020` | panels, inputs, result | |
| `surface-2` | `#ebefef` | `#1f2b2a` | sunken: table heads, segment track | |
| `ink` | `#172020` | `#edf2f1` | headings, numbers | 16.6 / 14.7 |
| `ink-2` | `#3a4645` | `#c3cecc` | body copy | 9.8 / 10.3 |
| `ink-3` | `#5a6866` | `#9aa8a6` | help text, units, captions | 5.8 / 6.8 |
| `line` | `#d9e0df` | `#2c3a39` | decorative dividers | |
| `line-strong` | `#808f8d` | `#6c7d7b` | input borders (WCAG 1.4.11) | 3.4 / 3.9 |
| `accent` | `#13666a` | `#5cc0bd` | buttons, links, double rule | 6.7 / 7.7 |
| `accent-soft` / `accent-ink` | `#e3f0f0` / `#0c4245` | `#143534` / `#b9e6e4` | selected state | 9.6 / 9.8 |
| `good`, `warn`, `bad` (+ `-soft`) | | | status words, notes | all ≥ 5.4 |

All text pairs pass WCAG 2.2 AA in both themes (computed, see the table).
`on-accent` is the text colour on an accent button (6.7 / 7.8).

**Legacy bridge.** Tailwind's `blue-*`, `indigo-*` and `gray-*` scales are
overridden with the petrol and cool-grey scales, so the ~120 unmigrated
calculators inherit the identity without being edited. The old variable
names (`--color-primary`, `--color-text-secondary`, `--color-success-light`
…) are aliases of the new tokens. A small "legacy dark-mode repair" block in
`globals.css` fixes headings, cards and intros that set a light colour with no
`dark:` partner (the unreadable H1s on /barselsdagpenge and /rentefradrag).
Delete those rules once every page is migrated.

Tailwind v4 draws `border` in `currentColor` by default; the base layer now
sets `border-color: var(--color-line)` globally.

### Type

- **Font:** the platform's own UI font (`system-ui`, San Francisco, Segoe UI,
  Roboto). No web font, so no font request and no layout shift. Inter used to
  be downloaded and preloaded but was never applied; it is removed.
- **Root size:** `html { font-size: 106.25% }` (17 px by default, but it now
  follows the reader's own font-size setting; a px value ignored it). The
  frozen non-Danish locale keeps a fixed 17 px.
- **Scale:** H1 28 px on phones / 36 px from `sm`; H2 19-21 px; body 17 px;
  labels 16 px; help text 15 px. Nothing smaller than 15 px except badges.
  Inputs are ≥ 18 px, so iOS never zooms on focus.
- **Numbers:** `tabular-nums` wherever numbers are compared (results,
  breakdowns, tables). Danish formatting everywhere: `1.500.000`, `4,5`.
- Long Danish compounds break instead of clipping (`hyphens: auto`,
  `overflow-wrap: anywhere` on H1). Main and footer text has
  `overflow-wrap: break-word`. Flex and grid items holding one long word
  (choice cards, footer links, summary headings) need `min-w-0` plus
  `wrap-anywhere hyphens-auto`: break-word does not shrink their minimum
  width. The page is never clipped sideways to hide overflow.

### Space, radius, shadow

- Spacing follows Tailwind's 4 px scale; use 4, 8, 12, 16, 20, 24, 32, 40.
  Related things sit closer than unrelated ones (label → field 6 px, field →
  field 20 px, section → section 32-40 px).
- Radius: `sm` 6, `md` 8 (controls), `lg` 12 (panels), `xl` 16. A child never
  rounds more than its parent.
- Shadows: only `shadow-raised` (the result card, the selected segment) and
  `shadow-overlay` (menus, sticky result bar). Everything else is a border.

### Motion

Only in response to the user (opening a section, the sticky bar sliding in).
All transitions and animations are switched off under
`prefers-reduced-motion`. The staggered fade-in on lists is gone.

### Touch and focus

Every control is at least 44 px tall (inputs 48 px). Focus is always a 2 px
`focus` outline with 2 px offset, 3:1 against both themes. Anchors get
`scroll-margin-top` so the sticky header never covers a focused target.

## Components

### `CalculatorShell` (`src/components/shell/CalculatorShell.tsx`)

The page frame. Order on every calculator page:

1. breadcrumbs (current page hidden on phones; the H1 says it)
2. H1 and at most two lines of intro
3. the calculator (`children`) with its `ResultCard`
4. **Næste beregning**: three contextual links (`next`)
5. ad slot 1 (`AdSlot position="result"`, automatic; only on the Danish
   domain with `NEXT_PUBLIC_ADSENSE_ENABLED=1`, fixed height 18 rem on phones
   and 19 rem from `md`, so CLS stays 0; never between input and result)
6. long content (`content`): `ContentSection`s, `FaqSection`, related links
7. ad slot 2 (`AdSlot position="bottom"`, only when there is `content`)
8. **Kilder og senest kontrolleret** (`sources`: `verifiedAt` + URLs from the
   rate objects in `src/lib/satser-2026.ts`)

`rail` adds the desktop-only right column (popular calculators).

Ads need no prop: every Danish page in the shell gets both slots. To keep a
page free of ads, add its path to `AD_FREE_PATHS` in `src/lib/ads.ts`
(`/embed/*` is always free). See `docs/annoncer.md`.

`CalculatorArea` (client) wraps the calculator. It tracks the latest
`ResultCard` that changed and shows a compact **sticky result bar** on phones
when: the user has interacted, there is a result, the result is off screen,
and no input has focus (so it never covers the keyboard). Tapping it scrolls
back to the result. The logic is `shouldShowStickyResult()` and is unit
tested. It replaces the dead `ScrollToResult`.

A page with several calculators in one shell (like `/tidsberegner`) wraps
each one in `<div data-calculator="">`. The bar then only shows a result from
the calculator the user touched, and hides when that calculator has no result,
instead of falling back to a neighbour's number (`pickActiveResult()`).

`ContentSection` is a `<details>` with a real `<h2>` in the `<summary>`, so
folded content stays in the HTML and in the heading outline. `FaqSection`
renders every answer in the HTML (the old `FAQ` only rendered an answer after
a click).

### `ResultCard` (`src/components/ui/ResultCard.tsx`)

`label` (an `<h2>`), `value` (formatted string), `unit`, one line of
`explanation`, optional `status` word with tone, optional `breakdown` rows (a
`total` row gets the double rule) and `actions` (Kopiér, Del, Nulstil). The
value region is `aria-live="polite"`. `value={null}` shows `emptyText`.
`summary` sets the sticky bar text.

### Inputs (`src/components/ui/NumberInput.tsx`, `controls.tsx`)

**`NumberInput`** is the only number field. It is `type="text"` with
`inputMode="decimal"` (or `"numeric"` with `decimal={false}`), so every
keyboard gets a number pad and no browser silently rejects a comma. Parsing
is `parseDanishNumber()` in `src/lib/parse-number.ts` (fully tested):

- empty is empty (`null`), never 0, and a cleared field stays cleared;
- `4,5` → 4.5 (not 45); `1.500.000` → 1500000; `1.500` → 1500;
- a single `.` that is not a thousands group is a decimal point (`4.5` →
  4.5; iOS decimal pads only offer `.`);
- both separators: the last one is the decimal (`1.500,75`);
- malformed groups (`1.50.0`) are rejected, not guessed;
- leading zeros are dropped (`015000` → 15000), and the text is tidied to
  Danish format on blur.

Unit as suffix, label, help text, error text (after blur, or immediately from
the `error` prop), min/max validation messages from `i18n`.

`InputField` (the old shared field, 11 callers) now renders `NumberInput`
inside, mapping an empty field to `0` for callers that store plain numbers
(`emptyValue={0}`), so they keep working unchanged. On the frozen non-Danish
site it renders `src/components/legacy/InputField.tsx` instead (the
pre-redesign native number field with `step` and `parseFloat`), as a lazy
chunk that Danish pages never load. Danish parsing ("1.500" is 1500) would
change what Swedish users get, so it stays Danish-only.

`ProcentBeregner` and `KvadratmeterBeregner` are shared by both sites. Danish
pages get labelled `NumberInput` fields, a `ResultCard` with the calculation
written out, and `CalculatorArea` around the calculator for the sticky result.
Other locales keep the older fields and result box, behind `locale === "da"`.
`ModeSelector` takes `compact` to hide the descriptions on phones.

`RuteAfstand` takes `visning="kort"` when the page has no editable km field
(`/afstand-mellem-adresser`): no text points to a field, and a failed lookup
gets a "Prøv igen" button. `onRyddet` tells the caller to drop the old km when
an address changes.

**`controls.tsx`**: `Select`, `Segmented` (2-4 options, native radios),
`RadioGroup` (choice cards with a description), `Checkbox` (whole 44 px row is
the target) and `Slider` (28 px thumb on a 44 px track, `aria-valuetext`).

### `ResponsiveTable` (`src/components/ui/ResponsiveTable.tsx`)

`mode="stack"` turns each row into a small card below 480 px (column names
from `data-label`); `mode="scroll"` is a keyboard-scrollable region with edge
shadows that show there is more. Neither ever scrolls the page sideways. For
existing JSX tables inside prose, wrap them in
`<div className="mb-scroll-x" role="region" aria-label="…" tabIndex={0}>`.

### Header, search, footer, theme

- Header: logo (petrol tile with an equals sign: the answer, not the keypad),
  the category menus, search on every page (inline from `xl`, an icon that
  opens a search row below that), theme toggle and the mobile menu. The
  search index is imported lazily on first focus, so it adds no JavaScript to
  a page until someone searches. Mobile menu: `aria-expanded`, Escape closes
  and returns focus, focus trap, scroll lock, Danish labels. Icon sizes are
  px, so 150 % text zoom grows the text but not the bar.
- Footer: same content, new style (light surface, two columns on phones).
- Theme: an inline script in `<head>` (`src/lib/theme-script.ts`) sets the
  `dark` class before first paint, so there is no flash. `ThemeProvider` no
  longer hides or unmounts the app during hydration.

## Reference pages

Migrated in this job: `/`, `/dato`, `/afstand-mellem-adresser`, `/bmi`,
`/barselsdagpenge`, `/su`, `/tidsberegner`. The Danish page renders the shell;
any other locale renders the old layout unchanged (the Swedish site is frozen).
Both branches sit behind `{locale === "da" && …}` / `{locale !== "da" && …}`
so `scripts/locale-leak.mjs` can verify that Danish copy never reaches
beraknare.se.

Measured at 390×844 (before → after), see `docs/audit-2026-11/redesign-shots/`.

Built on the shell later: `/stopur`, `/timer`, `/pomodoro`, the Danish
`/nedtaelling` and `/enheder`, and the `/omregn/<pair>` pages (see README).
The time tools use their own big reading (`src/components/tid/ui.tsx`,
`StorVisning` with the ledger double rule) instead of `ResultCard`, because
the reading changes many times a second and must not be an `aria-live`
region. A component mounted deep inside a long Danish branch should repeat
the guard at its mount (`{locale === "da" && <X />}`): the leak scanner only
looks 2,000 characters back for it.

Built on the shell later: `/valuta` with the pair pages `/valuta/<fra>-til-<til>`
and the new `/koerselsgodtgoerelse` (screenshots in `docs/screenshots/valuta-koersel/`).
The currency pickers use a native `<select>` with an `<optgroup>` for the most
used currencies, styled like `Select`.

### `/om` (trust page)

Not a calculator, so no shell: H1 and intro as in the shell header, a quiet
ledger of facts (`<dl>` on hairlines), then plain sections with real `<h2>`s
and term/description rows instead of cards. Every number on the page comes
from code: the calculator count from `getHomeCalculatorCount`, the source
count, domains and verification range from `src/lib/om-fakta.ts` (which walks
the Danish rate modules for https URLs and `*verifi*` dates), the rate year
from `AKTIVT_AAR`. Publisher details live in `src/lib/udgiver.ts` and feed both
the copy and the `AboutPageSchema` (AboutPage + Organization, sharing the
`/#organisation` @id with the layout's `OrganizationSchema`). The Swedish
branch and the hidden Norwegian domain (old markup in
`src/app/[domain]/om/legacy-no-content.tsx`) are frozen and pinned by snapshots written
before the redesign (`src/app/[domain]/om/__snapshots__/`). Screenshots: `docs/screenshots/om-redesign/`.

## How to migrate a calculator

Work page by page; each migration is one PR.

1. **Page.** In `src/app/<slug>/page.tsx`, render the Danish branch inside
   `CalculatorShell`:
   ```tsx
   {locale === "da" && (
     <CalculatorShell
       breadcrumbs={<Breadcrumbs items={…} />}
       title={pageData.title}
       intro="Én eller to linjer: hvad skriver jeg, hvad får jeg."
       next={[ /* exactly 3, the natural next step from this result */ ]}
       content={<>
         <ContentSection title="…">…existing prose…</ContentSection>
         <FaqSection items={pageData.faqItems} />
         <RelatedCalculators current="/slug" />
       </>}
       sources={{ verifiedAt: X_2026.verifiedAt, items: [{ label, url: X_2026.source }] }}
     >
       <XBeregner />
     </CalculatorShell>
   )}
   ```
   Keep any non-Danish branch exactly as it was, behind `locale !== "da"`.
   Daonly pages (`daOnly: true` in `calculator-list.ts`) need no second branch.
   Keep `dynamic()` imports where the page has them.
2. **Content.** Split the long prose at each `<h2>` into a `ContentSection`
   (the `<h2>` text becomes `title`). Do not delete or rewrite copy. Put
   short, high-value text that the page ranks on in `defaultOpen` sections.
   Wrap wide tables in `mb-scroll-x` or use `ResponsiveTable`.
3. **Inputs.** Replace every `<input type="number">` with `NumberInput` (or
   `InputField` if the state is a plain number). For string state, use
   `value={machineNumberOrNull(s)}` and `onValueChange={(v) => set(v === null ? "" : String(v))}`.
   The state then holds machine strings ("12.125" means 12,125), so never
   read it back with `toNumberOrNull`, which would see Danish thousands.
   Replace button rows that pick one option with `Segmented` or `RadioGroup`,
   `<select>` with `Select`, ranges with `Slider` or the `mb-range` class.
4. **Result.** Replace coloured result tiles with one `ResultCard`: the main
   number as `value`, the rest as `breakdown` rows, notes as `children`, and
   Kopiér / Del / Nulstil as `actions`. Move static reference blocks (rate
   tables, partner boxes) out of the component into the page's `content`, so
   "Næste beregning" sits directly under the result.
5. **Colours.** No hex, no `dark:` pairs, no `blue-*`/`gray-*` in new code:
   use the semantic tokens. Delete the page's reliance on the legacy
   dark-mode repair.
6. **Tests.** Update tests that read DOM details (`.text-5xl`,
   `type="number"`, `toHaveValue(75)`) to the new contract:
   `[data-result-value]`, `type="text"`, `toHaveValue("75")` (Danish text).
   Calculation tests in `src/lib` must not change.
7. **Check.** `npm run lint`, `npm run typecheck`, the whole `npm test`, and a
   390×844 screenshot in light and dark: first input above the fold, no
   horizontal scroll, result card readable in both themes.
