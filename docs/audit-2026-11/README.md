# Audit and redesign plan, November 2026

Independent review of minberegner.dk on 28/11-2026, used as the shared brief for the redesign and 2027 work. All reports are in Danish.

| Report | Author | Content |
|---|---|---|
| `claude-panel.md` | Claude Opus | 8-persona panel, code + live mobile/desktop testing |
| `agy-panel.md` | AGY (Gemini 4) | same brief, independent |
| `vibe-panel.md` | Mistral Vibe | same brief, independent |
| `claude-satser.md` | Claude Opus | every year-dependent rate, official 2027 values with sources |
| `agy-satser.md` | AGY (Gemini 4) | same brief, independent cross-check |
| `seo.md` | Claude Sonnet + OpenSEO/GSC | CTR quick wins, new calculators, 2027 seasonality |
| `ctr-titler.md` | Implementation | Danish title inventory and 14- and 28-day GSC measurement plan |
| `tech-radar.md` | Technology audit | CI, rendering and framework measurements |

Where the two rate reports disagree, the official source decides. Never pick a number because one report says so.

## Decisions (Mads, 28/11-2026)

- Full redesign now: new design system, with the bug fixes built into it.
- The chat widget (`BeregnerAssistent`) is removed. Nothing tracks its use, and it overflows on 360 px. Its keyword synonyms move into the site search.
- The cookie banner goes away while AdSense is off, because analytics is cookieless. The consent solution for AdSense must be our own or open source, minimal and fast. Research on that is pending.
- Frameworks are upgraded to the latest stable versions (Node 26 LTS, Next 16.4.6, React 19.3, TypeScript 7, lucide 1.x).
- New pages: calendar and holidays 2027, state pension and ældrecheck 2027, stopwatch/timer and unit converters, currency converter and kørselsgodtgørelse.
- Claude merges and deploys after green CI and a fresh-context review with no P1.

## Waves

1. **Foundation** (parallel):
   - framework upgrade
   - correct the rates that are already wrong in 2026, using one shared tax engine
   - SEO/mobile hotfixes (robots.txt `/_next/`, chat removal, cookie banner, hydration #418)
   - CTR titles
   - design system and shell
2. **On the new foundation:**
   - multi-year rate structure and 2027 values
   - migrate every calculator to the shell in batches
   - new pages
   - trust/affiliate cleanup (/om, privacy, badges)
3. **AdSense:** the consent solution, then ad slots in the new layout.

## SEO and mobile hotfixes

Danish crawler rules allow Next.js rendering assets. The chat widget's Danish
synonyms now work in the existing homepage search. Exact synonym matches
appear before partial matches.

The Danish site has no cookie banner of its own. Google's CMP asks for ad
consent (see `docs/annoncer.md`). The footer link "Annonceindstillinger" and
the AdSense sections in the policies require both an enabled AdSense flag and
a numeric result slot ID. The policies explain how to withdraw consent when
ads are enabled.

The SU form and default estimate are available in the server HTML. The time
calculator formats Danish seconds with an explicit locale, and the percentage
page places its embedded calculator outside the paragraph. Danish headings and
the mobile header can wrap when text is enlarged. The Danish mobile menu opens
below the header, and the Danish root font size follows the browser's text
preference.
