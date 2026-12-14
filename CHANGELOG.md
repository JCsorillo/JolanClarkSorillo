## [1.1.5] - 2026-12-14

### Fixed
- Reinstated explicit homepage section ordering so every existing section renders in the intended sequence.
- Kept interests, Spotify playlists, local music player, and the interactive arcade preview on the homepage.
- Kept reviews immediately above the existing Have a Problem? contact section and footer.
- Preserved the monochrome homepage light/dark lamp behavior.
- No content or assets were removed.

### Validation
- Verified the homepage HTML contains the music, playlist, and arcade sections and their existing interactive hooks.
- Verified CSS order rules cover all homepage sections and place reviews near the bottom.
- Verified the stylesheet cache reference was updated.
- Source-level validation only.

## [1.1.4] - 2026-12-14

### Changed
- Restored the homepage's personal-interest section, Spotify playlists, local Top 15 music player, and interactive arcade preview from the pre-reorganization homepage.
- Kept the existing professional introduction, services, selected work, featured application, experience, process, FAQ, reviews, contact section, and footer.
- Kept reviews near the bottom, immediately before the existing contact section.
- Re-enabled only the game-preview carousel on the homepage; other homepage motion effects remain disabled.
- Loaded the local music player only when its homepage playlist is present. Spotify embeds remain gated by the existing media-cookie consent.

### Validation
- Confirmed all three restored sections appear once and in the intended order before FAQ and reviews.
- Confirmed the local player module is imported only when the playlist exists.
- Confirmed homepage game carousel initialization is enabled without re-enabling unrelated motion effects.
- Confirmed contact and footer markup remain unchanged.
- Source-level validation only; live browser playback and mobile interaction still require a deployed-device check.


## [1.1.3] - 2026-12-14

### Changed
- Reorganized the homepage around a concise client journey: introduction, services, selected work, featured application, relevant experience, process, FAQ, reviews, and contact.
- Replaced the colorful homepage palette lamp behavior with a monochrome light/dark switch; other pages retain their existing palette selector.
- Removed homepage-only ambient aurora, marquee/reveal motion, particle canvas, and decorative interaction layers.
- Replaced personal-interest and repeated skills content on the homepage with clear service descriptions and verifiable professional background.
- Updated the visible FAQ and matching FAQ structured data to focus on prospective clients.
- Replaced three-across service, experience, and process tiles with editorial rows; removed redundant numbering and raised small text sizes.
- Preserved the existing contact section and footer mount without changing their markup.
- Added an atomic private-schema rate limiter and deployed admin-console v13. Global requests, admin login/session actions, public RPC calls, store reads, and comment submissions now have action-specific limits. The rate-limit RPC is executable only by service_role.

### Validation
- Confirmed the homepage JSON-LD parses and its FAQ entries match the visible FAQ.
- Confirmed the dynamic project showcase hook, Mobile Kiosk section, reviews section, contact CTA, and footer mount remain present.
- Confirmed the homepage lamp now toggles the shared light/dark theme and announces the correct action to assistive technology.
- Verified the atomic limiter allows requests up to the configured threshold, rejects the next request, and cannot be executed by anon or authenticated roles.
- Source-level validation completed; live responsive browser regression and production deployment checks remain outstanding.

## [1.1.2] - 2026-12-14

### Changed
- Removed the duplicated skills marquee and repeated hero watermark; the hero now uses one concise capability line and keeps the interactive lamp.
- Removed redundant homepage role-pathway, simulated CCTV dashboard, duplicate workstation-spec, playlist, and arcade-preview sections. The dedicated Portfolio, Resume, About, and Leisure pages remain the detailed destinations.
- Kept the homepage bento summary but removed its animated border and count-up effect; the displayed connection speed remains a static, stated value.
- Removed scroll-triggered fade/blur reveals, cursor spotlights, 3D card and portrait tilt, cursor glow, button ripples, moving text, magnetic links, and pinned-scroll sections.
- Removed automatically injected decorative heading icons and outbound arrows. Icons remain only where they help identify a contact method or functional control.
- Reduced ambient background intensity and stopped pulsing status indicators while preserving the theme palettes, lamp, and dark/light mode.
- Added the Shop route to the XML sitemap and added the canonical URL to the intentionally noindex Leisure route.
- Simplified the shared motion script to the small clock and cookie-preference behaviors still needed by the pages.

### Validation
- Checked all 12 homepage sections after consolidation and confirmed the removed section IDs had no internal homepage links.
- Confirmed the Shop route is indexable and included in the sitemap; Leisure remains noindex and excluded.
- Updated shared CSS and JavaScript cache references across the legacy and directory route documents.
- Source-level checks completed; live browser/device regression and Search Console recrawl remain deployment checks.

## [1.1.1] - 2026-12-14

### Fixed
- Removed the conflicting hero-heading gradient backgrounds that caused a solid blue rectangle with invisible text on mobile.
- Restored a solid, theme-aware hero heading color with no gradient text clipping.
- Changed all seven named palette families to monochromatic accent shades while preserving their primary colors, light/dark surfaces, palette names, and the Auto option.
- Updated the palette generator so future regeneration preserves the same-hue accent system.
- Changed card and glass shadows to use the active accent hue, reduced the strength and length of repeated section separators, and raised the minimum small metadata size.
- Removed duplicate homepage hero copy and consolidated the availability detail so the first screen has a clearer hierarchy.
- Completed Twitter title and description metadata for About, CICS, NISU, and Shop routes.

### Design direction
- Applied 21st.dev's text-first hero guidance: clear statement, supporting copy, a small number of actions, and authentic project evidence.
- Kept the existing HTML/CSS/JavaScript architecture and signature interactive lamp; no React/Tailwind migration or generic component bundle was added.
- Applied the video's 17-point checklist selectively: monochromatic palettes, quieter dividers, eased motion, readable type, coherent shadows, and existing focus/reduced-motion behavior.

### Validation
- Source-level CSS, palette-generator, metadata, and responsive-rule checks completed.
- Live mobile screenshot comparison and real-device performance profiling remain to be confirmed after deployment.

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
