## [1.6.5] - 2026-12-20

### Fixed
- Removed the third System/Auto stop from the theme button. The site follows the device appearance by default; the single sun/moon control now switches directly between Light and Dark only when clicked. It never cycles back to a separate System button.
- Updated the header and floating theme controls to show the action they perform (switch to light or dark), while retaining the system preference until the visitor manually changes it.
- Restored full solid brand-color fills on the homepage "Have a problem to solve?" contact deck: WhatsApp green, Gmail red, Viber purple and LinkedIn blue, with readable white typography and clear action buttons.
- Preserved the overlapping, tap-to-cycle card order and the original contact destinations.

### Validation
- Verified the theme control no longer includes a System/Auto button state and manual clicks toggle only Light/Dark.
- Verified each contact card has a solid brand background, white foreground, and the layered card transforms remain intact.
- Updated homepage/contact asset references and service-worker cache version.
- GitHub Pages deployment validation pending.
## [1.6.4] - 2026-12-20

### Fixed
- Updated the homepage to request the current Studio palette, theme bootstrap and shared theme-control script rather than its previous cached asset versions.
- Synced the contact routes to the current theme bootstrap version.
- Corrected the floating theme control's pressed state so Auto is not represented as a manual Light/Dark selection.

### Validation
- Confirmed homepage and contact-page asset URLs resolve to the updated release assets.
- Confirmed the dock reports Auto as unpressed and continues to expose the system-following label.
## [1.6.3] - 2026-12-20

### Changed
- Replaced the default warm red/orange theme with a restrained Black & Gold Elegance palette: ivory and charcoal surfaces, deep navy support color, and muted gold accents.
- Kept gold as a highlight rather than a large-area fill; light-mode buttons use a darker gold for accessible contrast, while dark mode uses brighter gold with a dark foreground.
- Replaced the ambiguous sparkle appearance icon with a device/monitor icon and clarified its Auto label: it follows the visitor's operating-system appearance setting.
- Migrated existing saved theme preferences one time to Auto + the new default palette; visitors may still choose Light or Dark manually.
- Restored the contact method deck as overlapping, tap-to-cycle cards with the original WhatsApp green, Viber purple, LinkedIn blue and Gmail multicolor signature details.
- Added explicit stacking/positioning rules to the final shared style layer so unrelated page styles cannot flatten the deck into a vertical accordion.
- Updated service-worker asset fetches to revalidate CSS and JavaScript rather than serving stale cached versions after a release.

### Validation
- Checked light/dark gold token contrast values, including accessible foreground choices for primary buttons.
- Verified contact deck position, transforms, z-index order and tap-to-cycle JavaScript remain intact.
- Verified theme bootstrap migrates existing devices to Auto mode and listens for system appearance changes.
- Source-level validation completed; physical-device visual regression remains pending.

## [1.6.2] - 2026-12-20

### Fixed
- Restored the original interactive, overlapping contact-card deck and its tap-to-cycle behavior on mobile and desktop.
- Restored each contact method's recognizable brand color treatment: WhatsApp green, Gmail's neutral compose surface with its four-color signature, Viber purple, and LinkedIn blue.
- Removed only the later stylesheet overrides that converted the deck into a vertical accordion; retained the fixed-header spacing correction and theme-aware global styling.
- Kept the original contact-card markup, destinations, and interaction logic unchanged.
- Updated contact stylesheet and service-worker cache versions so the corrected deck is fetched by returning visitors.

### Validation
- Confirmed the contact renderer still rotates the selected card to the front and preserves keyboard-operable card headers.
- Confirmed the original absolute-positioned deck, per-brand surfaces, fixed card sizing, and mobile stack offsets are no longer overridden by the Studio layer.
- Source-level validation completed; visual verification on the user's physical device remains pending.

## [1.6.1] - 2026-12-20

### Fixed
- Rebuilt the shared contact-method deck as a readable, non-overlapping responsive list/accordion. Contact methods now use neutral theme surfaces rather than saturated brand-color slabs, and inactive card content no longer creates stacked overlap.
- Corrected dark-mode Gmail/contact copy contrast, including the WhatsApp typing caption and action link foreground.
- Removed the green availability badge treatment from the shared contact close in favor of neutral metadata.
- Increased top spacing on inner-page content to prevent the fixed navigation capsule from covering page introductions.
- Changed the default Studio accent from ember/terracotta to a clearer signal red; the system light/dark preference remains intact.
- Refreshed the homepage and contact route stylesheet/script cache keys.

### Validation
- Verified the contact card DOM remains accessible and interactive, with existing destinations and contact details preserved.
- Verified the stylesheet overrides remove absolute card stacking and force theme-aware foreground/background colors.
- Source-level validation completed; physical-device visual QA remains pending.

## [1.6.0] - 2026-12-20

### Added
- Added a shared Studio design layer across every public route, the portfolio aliases, project showcase, game pages, shop and private admin pages.
- Introduced a restrained editorial visual system with warm neutral light mode, deep charcoal dark mode, a focused red accent, purposeful Bento layouts, selective glass surfaces and softer depth.
- Added a consistent responsive type scale, spacing rhythm, interaction states, accessible focus treatment and reduced-motion handling.
- Added the Studio stylesheet to the PWA core cache and rotated the service-worker cache so installed copies can retrieve the new design offline.
- Added an explicit light/dark color-scheme declaration to the site pages.

### Changed
- System appearance is now the first-run default for existing and new visitors; visitors can still choose Light or Dark manually from the theme control.
- Refined the homepage's client-facing messaging and social preview copy without removing the music, games, reviews, project content or personal sections.
- Reworked common public-page, legal-page and admin surfaces to rely on hierarchy and spacing instead of decorative borders and repeated panels.
- Clarified the privacy policy's local-storage consent behavior and refreshed the terms contact guidance.
- Expanded the XML sitemap to include Leisure, Games and the BFAR Estancia capstone page.

### Design principles
- Prioritize readable content, clear calls to action and proof of work over visual effects.
- Use Bento grouping only for related information; keep long-form reading surfaces calm and uncluttered.
- Reserve glass and soft elevation for navigation, overlays and a few high-value surfaces.
- Preserve visible boundaries on inputs and controls, keyboard focus, responsive layouts and reduced-motion preferences.

### Validation
- Verified that the new shared stylesheet is linked from all live HTML routes and that the system-theme bootstrap cache is refreshed.
- Updated the public policy pages, homepage social metadata and sitemap.
- Automated browser/device QA, live visual review and final deployment checks remain pending; this release is not being represented as a completed 10/10 audit until those checks pass.

## [1.5.4] - 2026-12-19

### Fixed
- Bumped the homepage palette stylesheet cache key so mobile browsers actually load the workstation panel's existing explicit light/dark high-contrast rules. The stale cache key was keeping the previous near-black text styling visible on the dark hardware panel.

## [1.5.3] - 2026-12-19

### Fixed
- Removed the accidental `page-home` class from both Portfolio routes; it was applying homepage-only layout and surface styling to the Portfolio body.
- Removed the gray intro tile treatment so the Portfolio introduction sits directly on the page background.
- Flattened the four portfolio highlight blocks into a clean two-column editorial strip with subtle separators rather than individual gray boxes.
- Corrected the mismatched closing tag for the intro aside.
- Refreshed the Portfolio palette stylesheet cache versions.

## [1.5.2] - 2026-12-19

### Fixed
- Fixed the homepage remote-workstation section's dark-on-dark text. The panel, specification cards, headings, descriptions, and verification label now use explicit high-contrast colors in both light and dark modes.
- Removed the green verification treatment from this section in favor of the restrained editorial red accent.
- On narrow screens, workstation specification cards now use a single readable column with improved text wrapping and line height.

## [1.5.1] - 2026-12-19

### Fixed
- If the visitor opens the menu before the remote animation asset finishes loading, the icon now synchronizes to the already-open state as soon as it becomes available.
- Switched the animated icon runtime to the documented lightweight Lottie player build, which is sufficient for the selected menu and arrow icons.
- Keep the static menu/arrow fallback visible until the Lottie SVG has actually loaded; restore it if the animation data fails.
- Force animated SVG strokes to inherit the current theme text color.
- Refreshed shared theme and main-script cache versions across all public, shop, admin and game routes.

## [1.5.0] - 2026-12-19

### Added
- Added an **Editorial Red** palette inspired by MaxiBestOf's restrained grayscale-and-red visual language: clean white/black canvases, neutral surfaces and a sparingly used `#E1220F` accent (softened to `#FF5949` in dark mode). Existing saved palette selections remain respected; the new palette is the default for visitors using Auto.
- Integrated useAnimations' MIT-licensed Lottie menu toggle and hover-replay arrow icons into the shared header and homepage text links. Static SVG/text fallbacks remain if the player or animation asset cannot load.

### Changed
- Added subtle red emphasis to primary actions, active navigation and key editorial labels only when the Editorial palette is selected.
- Updated shared theme, palette and script cache versions across public, admin, shop and game routes.

### Accessibility and performance
- Animated icons are skipped when `prefers-reduced-motion: reduce` is enabled.
- Lottie player is loaded on demand, and animation failures preserve the static fallback.
- No heavy scroll or WebGL effects were added; existing content and interactions remain intact.

### References reviewed
- useAnimations interaction patterns and MIT license; Details.so editorial and interaction inspiration; Smooothy drag/momentum slider principles; Annnimate reduced-motion and GPU-friendly motion guidance; Osmo hover and transition patterns; MaxiBestOf grayscale plus warm red palette.

### Validation
- Verified palette registration and default, theme token definitions for light/dark modes, useAnimations integration points, static fallbacks, and refreshed cache references. Browser/device visual QA and live deployment completion remain to be checked.

## [1.4.4] - 2026-12-19

### Changed
- Removed the animated tools-and-skills ticker from the homepage. The same skills remain represented in the dedicated Skills cards and Resume, avoiding duplicated content and clipped, distracting motion on mobile.
- Refreshed the homepage modern stylesheet cache version to `5.8.4`.

### Validation
- Verified the homepage requests the new stylesheet version and the stylesheet hides the ticker without removing the underlying skills content.

## [1.4.4] - 2026-12-19

### Changed
- Removed the large animated tools-and-skills marquee from the homepage. Its repeated skill labels are already covered by the capability, experience, and project sections; removing the strip gives the page a calmer flow and avoids the oversized moving pill band shown in the mobile screenshot.
- Refreshed the shared stylesheet cache version on public and admin routes so the removal is picked up by browsers.

## [1.4.4] - 2026-12-19

### Changed
- Removed the oversized, continuously moving tools-and-skills marquee from the homepage flow. The same capabilities remain available in the Professional Capabilities strip and dedicated skills cards, where visitors can read them at their own pace.

### Validation
- Confirmed the homepage no longer contains the tools marquee and retains the professional capability and skill sections.

## [1.4.3] - 2026-12-19

### Fixed
- Corrected the mobile floating dock's Message me button contrast in both light and dark modes. The late-loaded modern stylesheet had hard-coded a dark text color with `!important`, overriding the theme-aware CTA colors. The button now uses the active accent background and its matching high-contrast accent text token.
- Bumped the modern stylesheet cache version across public routes so mobile browsers fetch the correction.

### Validation
- Verified the hard-coded `#04141a` CTA color rule is replaced, the new accent foreground is applied to both `color` and `-webkit-text-fill-color`, and public routes reference `modern.css?v=5.8.3`. Deployment status checked after push.

## [1.4.2] - 2026-12-19

### Fixed
- Removed the outer framed panel from the Portfolio intro and flattened its note and highlight strip to match the border-light editorial layout.
- Corrected invalid Portfolio intro markup by closing the semantic `aside` element correctly.
- Changed the homepage location marker to the active warm accent without a glow.
- Refreshed the shared stylesheet cache version across public and admin routes.

### Validation
- Verified the Portfolio `aside` has a matching closing tag and refreshed asset references are present on all canonical public routes and both admin entry points. Live device/browser visual QA remains outstanding.

## [1.4.1] - 2026-12-19

### Fixed
- Corrected the accent-token cascade: the new warm-gold and muted-teal colors now override the earlier monochrome `!important` token values instead of silently losing to them.
- Restored readable text and neutral verification styling in the homepage workstation panel in dark mode, including inline-styled copy.
- Increased contrast on the mobile Resume / Message me action dock and made its primary action visibly accented.
- Forced homepage service labels to render as plain text without rectangular backgrounds, borders or chip surfaces.
- Restored visible, warm-gold animated marquee stars in dark mode.
- Removed decorative nested card borders and boxed backgrounds from portfolio case-study content.
- Added a soft gold/teal pool of light behind the interactive lamp.
- Fixed the dark-on-dark Shop Manager mobile navigation label.

### Added
- Expanded Shop Management with live inventory metrics, product search, and Published / Draft filters. Counts use the existing product API response; no sales or revenue data is invented.

### Validation
- Verified corrected CSS tokens and override selectors, balanced stylesheet braces, Shop Manager markup on both admin routes, product filter wiring, and refreshed asset cache references. GitHub Pages deployment status is checked separately; rendered physical-device QA remains outstanding.

## [1.4.0] - 2026-12-19

### Added
- Introduced a restrained warm-gold and teal accent palette while retaining the black-and-white visual foundation.
- Added a Shop Management inventory dashboard with live, draft, total-product, category, and affiliate-listing counts. Metrics are derived from the existing shop-list response; no sales or revenue figures are fabricated.
- Added a soft, theme-aware pool of light behind the interactive desk lamp.

### Fixed
- Improved the floating mobile Message me action dock contrast and accent treatment.
- Removed solid rectangular chip backgrounds from the homepage service labels.
- Restored visible colored particle/star accents in dark mode through theme-aware accent tokens.
- Reduced decorative borders and boxed surfaces across the portfolio case-study content.
- Refreshed theme and shop-dashboard asset cache versions on public and admin routes.

### Validation
- Verified source references, shop metric rendering hooks, CSS brace balance, and cache-version updates across the affected pages. Live browser/device verification remains outstanding.

## [1.3.1] - 2026-12-19

### Fixed
- Restored readable light text on dark surfaces for legacy homepage workstation cards and shared content components.
- Replaced the workstation verification badge's green styling with a neutral monochrome treatment.
- Corrected the mobile quick-action dock's foreground/background contrast and added safe-area-aware bottom spacing so it does not cover page content.
- Bumped the monochrome stylesheet cache version across the main public pages.

### Validation
- Source-level checks completed for the shared theme overrides, affected page cache references, and mobile dock selectors. Live device/browser verification remains outstanding.

## [1.3.0] - 2026-12-18

### Changed
- Restored a site-wide black-and-white visual system for both light and dark themes, regardless of previously saved accent selections.
- Rebalanced visual depth: page backgrounds are the darkest layer, content cards are subtly lighter, and dialogs/popovers use the lightest raised surface.
- Removed colored ambient washes and accent glows from shared surfaces; softened card borders, shadows, hover lift, and section dividers.
- Refreshed the palette stylesheet cache on the main site routes.

### Validation
- Source-level checks confirm monochrome theme tokens and refreshed stylesheet references. Live browser/device rendering still requires deployment verification.

## [1.2.2] - 2026-12-18

### Changed
- Hid the unfinished Shop page from the shared hamburger navigation; the page and its underlying content remain intact.

### Validation
- Confirmed the shared page-navigation list no longer includes Shop. Footer links and the Shop page itself are unchanged.

## [1.2.1] - 2026-12-18

### Changed
- Removed decorative pulsing green status indicators from the homepage and live clock; availability and location information remain as plain text.
- Flattened the homepage availability label to remove the glowing status-badge treatment.
- Updated affected stylesheet cache versions.

### Design alignment
- Preserved the clock controls and page content while removing decorative glow and unnecessary pill treatment in line with the supplied videos.

### Validation
- Source-level checks only; live browser rendering and production deployment still require verification.

## [1.2.0] - 2026-12-18

### Improved
- Refined shared typography with balanced headings, consistent reading line-height, and clearer section rhythm.
- Reduced decorative surface noise by softening card borders, top-edge highlights, and heavy shadows while preserving existing content, controls, and page layouts.
- Applied the shared stylesheet cache update to the canonical pages so browsers request the new design layer.

### Validation
- Confirmed the shared stylesheet change and updated cache references in the touched routes.
- Source-level review only; live browser rendering, mobile-device checks, and performance profiling still need deployment verification.

## [1.1.0] - 2026-12-14

### Improved
- Added a restrained editorial polish layer without introducing a React/Tailwind dependency or replacing the established page structure.
- Harmonized gradient treatments, ambient background colors, button fills, and card shadows around the active palette hue while preserving all eight lamp color choices.
- Reduced decorative motion and hover lift; the homepage headline and hero use calmer, more intentional motion.
- Improved small metadata legibility, button label wrapping, mobile min-width behavior, and code typography with slashed-zero numerals.
- Preserved visible keyboard focus styling and reduced-motion support.
- Applied mobile-safe viewport sizing to the desktop homepage hero.

### Design direction
- Use 21st.dev as a curated reference for craft and component quality, not as a reason to paste in a generic React component kit.
- Preserve the custom lamp, page-specific features, content, and existing HTML/CSS/JavaScript architecture.

### Validation
- Source-level changes and cache-busting updates recorded; live browser screenshots, real-device overflow checks, and performance profiling remain to be completed after deployment.

## [1.0.13] - 2026-12-13

### Fixed
- Corrected the mobile homepage lamp layout so the SVG scene has a fixed, compact height and the palette caption and instruction text flow below it without overlapping.
- Removed the mobile lamp slot's fixed aspect-ratio height, which allowed the full-height scene to collide with the caption and overflow its container.
- Kept the existing desktop lamp layout, interactive pull cord, palette switching, and mobile hero ordering unchanged.
- Bumped the lamp stylesheet cache version to ensure mobile browsers load the fix.

## [1.0.12] - 2026-12-13

### Fixed
- Removed the repeated BFAR Estancia feature block from both Portfolio routes while retaining the complete project overview and the separate case study.
- Removed repeated BFAR role and contribution-breakdown copy from the homepage; kept one clear role summary, one workflow estimate, and the private-archive disclosure.
- Removed the Portfolio call-to-action that sent visitors to a private source repository they cannot access.
- Corrected the homepage "See all reviews" destination to the Contact page's all-reviews section.
- Added the missing Resume section IDs used by the homepage work-history and project-evidence links.
- Added intrinsic dimensions to the Mobile Kiosk logo image to reduce layout shift.

### SEO and validation
- Updated the homepage and Portfolio sitemap last-modified dates.
- Audited 12 canonical route documents: no broken internal fragment links, missing local assets, duplicate IDs, missing image alt attributes, or invalid JSON-LD blocks were found.
- Confirmed public review navigation points to Contact and both Resume deep links resolve in source.
- Live browser/device, performance-score, and production deployment verification remain outstanding.

## [1.0.11] - 2026-12-13

### Changed
- Replaced the admin Shop category free-text field with a category selector and an Other / Custom option that reveals a custom category input.
- Renamed product pricing fields to Sale price and Original price while preserving the existing database fields for compatibility.
- Updated public product cards to show a SALE label, the active selling price, and a smaller crossed-out original price; savings are calculated only when the original price is higher.
- Converted each product's Questions & comments area into a native accessible disclosure dropdown that works on mobile and desktop.
- Bumped Shop/admin asset cache versions so browsers request the updated assets.

### Validation
- Confirmed both admin entry routes and both public Shop routes receive the matching changes.
- Confirmed the product questions form remains inside each product's own disclosure and no general visitor-review section is reintroduced.
- Confirmed existing storage fields price_php and price_note are retained; no database migration is required.
- Source-level checks completed; live browser/device and production deployment verification remain outstanding.

## [1.0.10] - 2026-12-13

### Fixed
- Removed the generic visitor-review form and review wall from both Shop routes; Shop remains focused on product discovery and product-specific questions.
- Added an authenticated admin unlock transition with a dashboard skeleton while protected overview data loads.
- Added a smooth dashboard entrance, retained automatic unlock after a valid passphrase, and preserved the manual Unlock console button as a fallback.
- Respected reduced-motion preferences and refreshed admin CSS/JS cache versions.

### Validation
- Verified both Shop route documents no longer contain the shared visitor-review section.
- Verified the admin login form and automatic Enter/blur unlock handlers remain present.
- Verified skeleton rendering, unlock/entrance animation hooks, reduced-motion overrides, and updated asset versions in source.
- Live browser/device regression and production deployment verification remain outstanding.

## [1.0.9] - 2026-12-13

### Fixed
- Shared the homepage growing-circle light/dark theme transition across all pages using the common site shell.
- Moved common header styling into a single shared visual layer so the glass capsule, condensed state, theme toggle and menu button match on every route.
- Synced the open accordion FAQ presentation, the full-bleed "Have a problem to solve?" contact close, and footer styling with the homepage.
- Kept the existing shared header/footer renderers in main.js as the single markup source; no page-specific duplicates were introduced.
- Replaced the legacy `/resume.html` custom footer with the shared footer mount so both Resume URLs render the same footer.
- Loaded the shared layer through the common base stylesheet so routes receive it without per-page CSS copies.
- Kept reduced-motion accessibility and responsive tablet/mobile layouts.

### Validation
- Confirmed all 24 standard HTML routes use css/style.css and the shared main.js shell.
- Confirmed the theme toggle already invokes the same View Transition API flow site-wide; the missing piece was global transition CSS.
- Verified the shared CSS source has balanced braces and that the duplicate homepage-only reveal keyframes were removed from motion.css.
- Live browser/device visual regression remains pending deployment.

## v1.11.0 — Resume education card overflow fix
- Prevent the Education/Credentials entry from inheriting the full-height bento-card rule.
- Keep the Education panel content-sized and remove the unnecessary nested card surface.
- Preserve the shared review component and responsive mobile layout.

# Changelog

Notable changes to the Jolan Clark A. Sorillo website.

## [1.0.7] - 2026-12-13

### Fixed
- Synced the Resume review section with the shared review component used across the other site pages.
- Removed the extra outer Resume review panel; the section heading and review wall now sit directly on the page background.
- Restored one consistent glass card around the review form, matching shared card radius, padding, theme-aware surface, border, and shadow.
- Matched form input, rating, action-button, and mobile stacking styles to the shared review component.
- Kept the review form functional and preserved a plain white print/PDF layout.

### Validation
- Confirmed the Resume markup already uses the same review component structure and data attributes as the other pages.
- Corrected the Resume-only stylesheet overrides that had flattened the shared form card and added a second outer panel.
- Live browser/device visual regression remains pending deployment.

## [1.0.1] - 2026-12-12

### Fixed
- Resume now inherits the shared light/dark color scheme instead of forcing the document root into light mode.
- Resume grid spacing now uses the shared responsive spacing token.
- Secondary accent shades are derived from the selected theme accent, preventing emerald, orange, crimson, and other palettes from drifting into unrelated hues.
- Shared bento and card grids use consistent gaps and prevent child content from forcing overflow.
- Touch and small-screen layouts no longer animate large blurred background layers or apply scroll-driven parallax, reducing unnecessary repaint work during fast scrolling.
- Updated shared CSS and JavaScript asset URLs across canonical and legacy pages to invalidate stale browser caches.

### Security and data
- Preserved the existing Supabase admin session hashing, rate limits, RPC allowlist, and row-level security policies.
- No database or authentication changes were made because the audit did not establish a concrete defect that justified changing the live security boundary.

### Validation notes
- Source changes were checked on the release branch for the updated theme variables, Resume color-scheme inheritance, responsive spacing rules, and cache-busting URLs.
- A live browser/device regression test was not available in this environment; verify the deployed pages on desktop and mobile after publishing.

## [1.0.3] - 2026-12-13

### Fixed
- Reworked the Resume paper and section surfaces to use the same translucent liquid-glass treatment, selected accent, theme tokens, and responsive spacing as the main site.
- Removed the fixed navy treatment from Resume action buttons; primary actions now use the selected accent palette and accessible accent contrast.
- Refined Resume mobile gutters, card padding, and surface hierarchy while preserving clean print/PDF output.
- Back-to-top is hidden at the top of every page and appears only after meaningful downward scrolling; it hides again when returning to the top.

### Validation
- Verified the Resume stylesheet and JavaScript asset versions are updated in the canonical route.
- Verified the back-to-top control uses the existing hidden-state CSS and is initialized from current scroll position.
- Live mobile/browser visual regression remains pending deployment verification.

## [1.0.4] - 2026-12-13

### Fixed
- Removed the nested review-form card so the review form is direct content inside one review Bento surface.
- Removed individual boxed surfaces from competency rows; retained clean separators and readable two-column content on wider screens.
- Rebalanced Resume Bento columns: summary and experience span full width; competency, projects, and education use intentional responsive columns.
- Tightened gutters, section gaps, and padding without compressing reading line-height.
- Added safe-area-aware bottom breathing room so the mobile sticky action bar does not cover the Resume form.
- Preserved a linear, border-light print/PDF layout.

### Validation
- Source selectors and mobile/tablet/desktop breakpoint overrides verified in the merged stylesheet candidate.
- Browser/device visual regression and live deployment confirmation remain pending.

## [1.0.5] - 2026-12-13

### Fixed
- Removed the outer Resume glass/card shell and decorative card surfaces from every Resume section.
- Flattened the review section and review form wrapper; retained functional input borders and rating controls.
- Removed decorative surfaces from print guidance, competency rows, and generated review cards.
- Retained responsive editorial columns, using whitespace and subtle dividers instead of Bento tiles.
- Preserved the site background, theme-aware typography, and linear PDF/print layout.

### Validation
- Source-level selectors and cache-busted Resume stylesheet reference verified.
- Live browser/device visual regression remains pending deployment.

## [1.0.6] - 2026-12-13

### Changed
- Restored selective glass panels inspired by the site's Arcade, Education, and Review surfaces.
- Added one panel each for Professional Summary, Education/Credentials, and the complete Reviews area.
- Kept identity header, competencies, work history, and projects open with restrained separators.
- Kept review form transparent inside its single parent panel; retained only functional input borders.
- Preserved responsive one-column mobile layout, theme-aware surfaces, and clean print output.

### Validation
- Reviewed Resume markup and scoped CSS selectors; updated cache-busted stylesheet reference to v1.8.0.
- Live visual regression still requires deployment and browser/device verification.
