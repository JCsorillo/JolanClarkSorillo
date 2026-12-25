## [6.17.4] - 2026-12-25

- Completed parity between `/admin/` and `/admin.html`: both now include the Affiliate activity, Product performance and Click activity sections and their dashboard navigation.
- Extended the admin motion/navigation controller to recognize all six dashboard views so the affiliate shortcuts open their matching sections.
- Added the updated motion controller to the service-worker core cache and bumped the cache to jcs-v12.0.16.

## [6.17.3] - 2026-12-25

- Completed the admin header isolation and loading-shell refinements: the skeleton now includes all six mobile navigation placeholders, all five Shop-manager KPI placeholders, and the search/filter row.
- Kept the skeleton's sidebar, header, navigation, KPI, chart/donut and management-panel breakpoints aligned with the live dashboard structure.
- Ran headless Chromium layout regression checks at 320×740, 393×852, 691×1536 and 980×1536 CSS pixels. The greeting remained horizontal, action buttons stayed separate, and no horizontal overflow was detected.
- Updated the service-worker cache to jcs-v12.0.15.

## [6.17.2] - 2026-12-25

- Removed the generic admin `.bar` header dependency and rebuilt the greeting/actions with an isolated responsive layout; the greeting now retains horizontal writing direction and full available width.
- Corrected the login transition markup by moving the loading shell outside the passphrase form and removing the orphaned inline skeleton fragment.
- Replaced the undersized placeholder with a structural mirror of the actual dashboard: sidebar, greeting/actions, mobile navigation, four KPI cards, chart/reviews overview, review rows, Shop manager and affiliate activity panels.
- Matched skeleton breakpoints to the dashboard's actual two/four-column KPI and chart/donut layouts, including the mobile sidebar/navigation behavior.
- Synchronized both admin routes and their affiliate analytics scripts.
- Bumped admin CSS to v7.14.0, admin JavaScript to v5.12.0 and service-worker cache to jcs-v12.0.14.

## [6.17.1] - 2026-12-25

- Rebuilt the admin mobile dashboard header with a constrained two-column grid so the greeting stays readable and cannot collapse into a narrow vertical strip.
- Reworked successful admin login: the dashboard remains hidden while data loads; a full-screen dashboard-shaped skeleton replaces the login card after credentials are verified.
- Removed the inline login-form skeleton that appeared underneath the passphrase field.
- The dashboard is revealed only after overview, shop manager and affiliate analytics initialization complete; failed loads return to the login form without exposing partial dashboard content.
- Bumped admin assets and service-worker cache to jcs-v12.0.13.

## [6.17.0] - 2026-12-25

- Fixed the admin dashboard's mobile greeting/header flex sizing so the greeting cannot collapse into a narrow vertical strip.
- Reframed Shop management as an affiliate recommendation catalog; removed retail valuation and discount-summary metrics.
- Replaced the POS, stock inventory and sales interface with affiliate activity, product performance and retailer-click analytics.
- Added privacy-minimal product detail-view and outbound-click events without collecting visitor identifiers, checkout, payment, order or physical-stock records.
- Product cards now open an on-site detail dialog first; visiting the retailer is a separate, tracked outbound action.
- Preserved product editing, image uploads, categories, publishing, questions/comments, affiliate disclosures and external retailer checkout.
- Bumped the service-worker cache to jcs-v12.0.12.

## [6.16.5] - 2026-12-25

- Added native cross-document View Transitions for supported browsers with a short exit fade and subtle incoming rise; no artificial navigation delay is introduced.
- Retained the existing top progress rail as a fallback and kept skeleton loading limited to genuinely asynchronous content.
- Respected reduced-motion preferences and applied the effect through the shared stylesheet, including the Shop and standalone product route, without changing product layout or controls.
- Bumped shared microinteraction CSS to v1.0.7 and service-worker cache to jcs-v12.0.11.

## [6.16.4] - 2026-12-25

- Extended the shared design-polish layer to standalone routes (BFAR capstone preview and shop product detail) that do not load the common site shell.
- Aligned the main/admin interaction bootstraps with microinteractions v1.0.5 and stylesheet v1.0.6.
- Preserved Shop-specific palette, product-card behavior, catalog layout and purchase CTA rules.
- Bumped service-worker cache to jcs-v12.0.9.

## [6.16.3] - 2026-12-25

- Aligned the main-module import, interaction module stylesheet request and service-worker precache entries with the final shared asset versions.
- Bumped interaction module to v1.0.4 and service-worker cache to jcs-v12.0.8.

## [6.16.2] - 2026-12-25

- Preserved the existing Shop product-card hover lift after the cross-page polish pass; removed the unnecessary transform override.
- Kept product-card shadows, catalog layout, prices, category navigation, affiliate links and CTA sizing unchanged.
- Bumped shared microinteraction CSS to v1.0.5 and service-worker cache to jcs-v12.0.7.

## [6.16.1] - 2026-12-25

- Completed the shared cross-page design polish layer for public routes using the common site shell.
- Added palette-aware highlight/selection contrast, balanced heading wrapping, overflow-safe long copy, eased control transitions and a compact one-line button-label utility.
- Preserved Shop product-card geometry, purchase CTA sizing, green palette and disclosure readability; no catalog, pricing, affiliate or product behavior changed.
- Kept viewport sizing and grouped fades opt-in where automatic application could alter page layout; reduced-motion support remains respected.
- Bumped shared microinteraction CSS to v1.0.4 and service-worker cache to jcs-v12.0.6.

## [6.16.0] - 2026-12-25

- Applied the design-audit layer site-wide through the shared microinteraction module, including Shop.
- Added Shop category press/selection feedback and search focus treatment while preserving product grid, pricing, affiliate links, category navigation, CTA sizing and green storefront identity.
- Updated Shop product depth to accent-tinted shadows without changing product card structure or interactions.
- Initialized shared polish on both admin entry points without changing authentication or admin workflows.
- Bumped shared microinteraction assets to v1.0.3 and service-worker cache to jcs-v12.0.6.

## [6.15.9] - 2026-12-25

- Applied a scoped 17-point design-polish audit: accent-tinted surface depth, slashed-zero code numerals, palette-aware keyboard focus, responsive button labels, opt-in grouped reveal timing, hanging punctuation and an `svh` viewport utility.
- Confirmed core public-page title, description, canonical, Open Graph and social-preview metadata already exist; retained existing metadata rather than duplicating tags.
- Preserved page-specific palettes, content, reduced-motion support and existing navigation; no new site sections or features were removed.
- Bumped microinteraction assets to v1.0.2 and service-worker cache to jcs-v12.0.4.

## [6.15.8] - 2026-12-25

- Added accessible high-craft interaction polish: toggle squash, magnetic-button compatibility, tap-pill glide, origin-aware command palette, focused search expansion and subtle velocity tilt.
- Reused existing skeleton handoff/loading states and scroll-progress behavior rather than duplicating them.
- Added hold-to-confirm for destructive admin deletions; keyboard activation remains available through the existing explicit confirmation dialog.
- Added an opt-in liquid-heart interaction hook only for explicitly marked like controls; did not restore removed music favorites.
- Added the new interaction assets to the service-worker core cache and bumped the cache to jcs-v12.0.3.
- Respected reduced-motion preferences and kept core controls functional without the effects.

## [6.15.7] - 2026-12-23

- Removed the remaining global no-wrap button rule from the generator and generated palette stylesheet; shared polish buttons and filters now wrap.
- Fixed mobile Leisure calendar month/timezone labels.
- Updated the static product-share page and regeneration template to use the Shop lemon/lavender identity and responsive text/actions.
- Bumped service-worker cache to jcs-v11.0.8.

## [6.15.6] - 2026-12-23

- Centered remaining mobile contact and service links, and fixed wrapping of Resume date/skill entries.
- Added admin dashboard responsive label/button rules to prevent ellipsized text from disappearing on narrow screens.
- Brought static product-share page into the Shop's lemon/lavender palette and made product copy and CTAs wrap responsively.
- Bumped service-worker cache to jcs-v11.0.7.

## [6.15.5] - 2026-12-23

- Added shared wrapping and min-width safeguards for public pages, action labels, player text and long content.
- Added responsive wrapping for the Leisure quick-tool launcher and game status/control areas.
- Removed pill/circular borders and shadows from plain metadata labels while retaining interactive filter/button affordances.
- Centered text-link/action groups on mobile and removed the border capsule from section-heading inline links.
- Allowed the stacked contact-card content to scroll internally rather than cut off long details.
- Bumped service-worker cache to jcs-v11.0.6.

## [6.15.4] - 2026-12-23

- Removed two orphaned CSS declaration blocks from the shared stylesheet and restored balanced parsing.
- Allowed body containers to shrink below the old 320px minimum to avoid narrow-device horizontal overflow.
- Fixed the missing closing Contact card wrapper on both mirrored Contact routes.
- Bumped service-worker cache to jcs-v11.0.5.

## [6.15.3] - 2026-12-23

- Rebuilt the homepage's first-scroll journey around visitor clarity: a sharper value proposition, three outcome-based service paths, selected project proof, a free first-look review CTA and a transparent three-step process.
- Moved the service paths and featured project proof before the longer About/experience section.
- Updated Portfolio, About, Contact and Resume titles, descriptions and opening copy to align the title tag, H1 and first paragraph with each page's intent.
- Added Portfolio and Contact next-step guidance, aligned the Shop heading and Resume headline with their page intent, and added a responsive conversion stylesheet.
- Preserved existing page-specific color identities, user content, music, games, reviews and project details. No fake urgency, pricing, traffic lifts or guaranteed rankings were added.
- Bumped the service-worker cache to jcs-v11.0.4 and precached css/conversion.css.

## [6.15.2] - 2026-12-23

- Updated the color lamp to display each page's assigned palette and prevent accidental global palette changes. The reading-light interaction remains available.
- Bumped the theme module to v4.5.3 and service-worker cache to jcs-v11.0.3.

## [6.15.1] - 2026-12-23

- Matched browser theme-color metadata to each assigned page identity.
- Improved the Shop search title and description with natural, product-relevant wording.
- Refreshed sitemap last-modified dates and excluded Leisure/Game routes that intentionally use noindex.

## [6.15.0] - 2026-12-23

- Applied page-scoped brand palettes: Shop uses Lemon Yellow + Electric Lavender; Leisure and Games use Deep Sea Blue + Foam White; Home and professional pages use Rose Marble + Chili Red.
- Added coordinated light/dark variants that preserve system appearance and manual Light/Dark behavior.
- Replaced the Shop's previous orange hero treatment and refreshed its logo and social preview to the assigned yellow/lavender identity.
- Added the page identity stylesheet to public route documents and the service-worker cache.
- Audited the traffic tutorial recommendations. Search Console ranking-position and competitor keyword opportunities require verified account data; no fabricated traffic or ranking claims were made.

## [6.14.1] - 2026-12-21

- Added a homepage recognition strip with resume-backed education, award, license and training credentials.
- Updated selected-work copy to explain audience, delivered features and live results without inventing commercial performance metrics.

## [6.14.0] - 2026-12-21

- Added accessible skeleton cards for the homepage's asynchronously loaded project carousel, with a real error fallback.
- Retained skeleton placeholders for reviews, video listings and live project previews; did not add a blocking full-page spinner/skeleton because the site's core content is server-rendered and already visible.
- Audited second-video recommendations: business-focused value proposition, services, project case studies, visitor reviews and genuine education/training credentials are already represented. No fabricated revenue, client conversion metrics or certifications added.
- Bumped the main script reference to v9.0.1 and service-worker cache to jcs-v9.17.0.

## [6.13.11] - 2026-12-21

- Added a final CSS removal guard for any stale favorites filter/button on the public Leisure music player.
- Bumped the Leisure stylesheet URL to v1.0.4 and service-worker cache to jcs-v9.15.0.

## [6.13.10] - 2026-12-21

- Removed the last unused favorite-related CSS selectors from the shared music stylesheet.
- Bumped the Leisure stylesheet URL to v1.0.3 and service-worker cache to jcs-v9.14.0.

## [6.13.9] - 2026-12-21

- Removed the remaining Favorites wording from the Leisure music empty state.
- Changed the homepage “See all 30 tracks” destination to the dedicated local-library anchor, bypassing the Spotify playlist embeds.
- Versioned the Leisure music-player module and removed unused favorite-only styling.

## [6.13.8] - 2026-12-21

- Removed the favorites feature from the local music player on both Home and Leisure: no heart button, favorites filter, saved favorites or favorite markers.
- Applied the clean frameless seekbar and varied equalizer layout to the Leisure player.
- Added the music-library target so “See all 30 tracks” jumps directly to the local 30-track player/list, skipping the Spotify embeds.
- Updated the Leisure stylesheet reference to v1.0.2 and the service-worker cache to jcs-v9.12.0.

## [6.13.7] - 2026-12-21

- Removed the unnecessary heart/favorite button from the homepage player only.
- Removed the rectangular frame around the duration slider, preserving the original compact seek track and thumb.
- Restored the seven varied equalizer bar heights while retaining the existing play-state animation.
- Bumped the homepage music stylesheet to v1.0.1 and service-worker cache to jcs-v9.11.0.

## [6.13.6] - 2026-12-21

- Restored the homepage music-player module initialization; the spinning vinyl, track title, seek bar, transport controls and equalizer are rendered again.
- Fixed the overriding legacy CSS rule that placed What people say above Play some games. Final order is music → games → reviews → FAQ → contact.
- Added homepage favorite-button styling and refreshed the service-worker cache to v9.10.0.

## [6.13.5] - 2026-12-21

- Restored all three Spotify playlist embeds and the Top 15 local music list to the homepage.
- Added the “See all 30 tracks” link to the full Leisure music library.
- Fixed explicit homepage section ordering so Play some games precedes What people say.
- Updated the homepage player module to v5.9.0 and the service-worker cache to v9.9.0.

## [6.13.4] - 2026-12-21

- Moved the full local music player and Spotify embeds from the homepage to the Leisure page; replaced the homepage playlist block with a compact link card.
- Added track search, saved favorites, Favorites-only filtering, and live result/empty states to the 30-track player.
- Removed the rectangular input border around the seek slider while preserving the interactive range control and keyboard focus treatment.
- Added `css/music.css` and bumped the service-worker cache to v9.8.0.

## [6.13.3] - 2026-12-21

- Reordered the homepage ending to Play some game → What people say → FAQ → Have a problem to solve? The review wall now follows the game preview, and the contact CTA closes the page before the footer.

## [6.13.2] - 2026-12-21

- Fixed mobile hero and first-section spacing so the floating navigation no longer overlaps the introductory label or accent line.
- Applied the shared mobile top-clearance rule across inner pages and the homepage.
- Bumped the shared palette stylesheet to v9.4.2 and the service-worker cache to v9.6.0.

## [6.13.1] - 2026-12-21

### Added
- Added a personal Thor Odinson spotlight on the About page only.
- Expanded the movie favorites with all five official Avengers films through Avengers: Doomsday while keeping Ready Player One and The Pope's Exorcist at #1 and #2.
- Preserved other movie and franchise favorites in a separate section.

### Fixed
- Improved shared spacing and overflow behavior for cards, headings, grids, buttons, tags, and long text across public pages.
- Added responsive rules for the Thor feature and movie ranking so they stack cleanly on narrow screens.
- Bumped the service-worker cache to v9.5.0 for the new styles and About page content.

## [6.13.0] - 2026-12-21

### Changed
- Applied the black-and-white surface system with forest green as the default accent across public pages.
- Removed orange and gold from the color-lamp palette cycle; retained cool blue, violet, rose, monochrome and forest green.
- Kept automatic OS appearance as the default and manual Light/Dark as the only user-facing theme choices.
- Added the approved-review wall to the Shop page and preserved the existing review submission flow on Contact.
- Improved shared CTA alignment, balanced icon spacing and responsive button sizing.

### Validation notes
- Updated the service-worker cache version to invalidate the previous visual assets.
- Browser-level interaction and social-preview validation remain to be run after Pages deployment.

## [1.6.5] - 2026-12-20

### Fixed
- Kept a single sun/moon appearance toggle. The site follows the device appearance automatically by default; pressing the existing icon switches to a manual Light or Dark override. No separate System mode button is added.
- Reasserted full-face brand-color fills for the homepage contact deck: WhatsApp green, Gmail red, Viber purple and LinkedIn blue. The card face remains solid beneath its content in both themes.
- Removed pseudo-element overlays from the contact cards and made their content layers transparent so the full card color is visible edge-to-edge.
- Bumped the homepage stylesheet URL and service-worker cache to bypass the previous cached card styling.

### Validation
- Confirmed the homepage requests studio.css v1.0.6 and the service worker installs cache v6.18.0.
- Confirmed the contact cards retain their layered translateY stack and tap-to-cycle renderer.
- Confirmed Auto remains the default theme behavior and the existing sun/moon control toggles only manual Light/Dark.
